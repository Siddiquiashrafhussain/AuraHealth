"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, UtensilsCrossed, Flame, Beef, Wheat, Droplet, Trash2, Pencil, ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { mealSchema, type MealFormData } from "@/lib/validators";
import { createMeal, deleteMeal, updateMeal, uploadMealImage } from "@/actions/meals";
import { formatDate, formatTime } from "@/lib/utils";
import type { Meal } from "@/types";

interface MealsClientProps {
  initialMeals: Meal[];
}

export function MealsClient({ initialMeals }: MealsClientProps) {
  const [meals, setMeals] = useState(initialMeals);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingMeal, setEditingMeal] = useState<Meal | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<MealFormData>({
    resolver: zodResolver(mealSchema) as any,
    defaultValues: {
      meal_name: "",
      calories: 0,
      protein: 0,
      carbs: 0,
      fats: 0,
    },
  });

  const totals = {
    calories: meals.reduce((sum, m) => sum + (m.calories || 0), 0),
    protein: meals.reduce((sum, m) => sum + Number(m.protein || 0), 0),
    carbs: meals.reduce((sum, m) => sum + Number(m.carbs || 0), 0),
    fats: meals.reduce((sum, m) => sum + Number(m.fats || 0), 0),
  };

  const openCreate = () => {
    setEditingMeal(null);
    reset({ meal_name: "", calories: 0, protein: 0, carbs: 0, fats: 0 });
    setImageFile(null);
    setDialogOpen(true);
  };

  const openEdit = (meal: Meal) => {
    setEditingMeal(meal);
    setValue("meal_name", meal.meal_name);
    setValue("calories", meal.calories);
    setValue("protein", meal.protein);
    setValue("carbs", meal.carbs);
    setValue("fats", meal.fats);
    setImageFile(null);
    setDialogOpen(true);
  };

  const onSubmit = async (data: MealFormData) => {
    setIsSubmitting(true);
    try {
      let imageUrl: string | undefined;

      if (imageFile) {
        const fd = new FormData();
        fd.append("image", imageFile);
        const uploadResult = await uploadMealImage(fd);
        if (uploadResult.error) {
          toast.error(uploadResult.error);
          setIsSubmitting(false);
          return;
        }
        imageUrl = uploadResult.url;
      }

      if (editingMeal) {
        const result = await updateMeal(editingMeal.id, data);
        if (result.error) {
          toast.error(result.error);
        } else {
          toast.success("Meal updated!");
        }
      } else {
        const result = await createMeal(data);
        if (result.error) {
          toast.error(result.error);
        } else {
          toast.success("Meal added!");
        }
      }

      setDialogOpen(false);
      router.refresh();
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    const result = await deleteMeal(id);
    if (result.error) {
      toast.error(result.error);
    } else {
      setMeals((prev) => prev.filter((m) => m.id !== id));
      toast.success("Meal deleted");
      router.refresh();
    }
  };

  const macroCards = [
    { label: "Calories", value: totals.calories, unit: "kcal", icon: Flame, color: "text-orange-400" },
    { label: "Protein", value: totals.protein.toFixed(1), unit: "g", icon: Beef, color: "text-red-400" },
    { label: "Carbs", value: totals.carbs.toFixed(1), unit: "g", icon: Wheat, color: "text-yellow-400" },
    { label: "Fats", value: totals.fats.toFixed(1), unit: "g", icon: Droplet, color: "text-blue-400" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Meal Tracker</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Log and track your daily nutrition
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger render={<Button
              onClick={openCreate}
              className="rounded-xl bg-gradient-to-r from-emerald-glow to-cyan-glow text-white"
            />}>
              <Plus className="mr-2 h-4 w-4" /> Add Meal
          </DialogTrigger>
          <DialogContent className="glass-card rounded-2xl border-border/30 max-w-md">
            <DialogHeader>
              <DialogTitle>
                {editingMeal ? "Edit Meal" : "Add New Meal"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label>Meal Name</Label>
                <Input className="rounded-xl bg-background/50" {...register("meal_name")} placeholder="e.g., Grilled Chicken Salad" />
                {errors.meal_name && <p className="text-xs text-destructive">{errors.meal_name.message}</p>}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Calories</Label>
                  <Input type="number" className="rounded-xl bg-background/50" {...register("calories")} />
                </div>
                <div className="space-y-2">
                  <Label>Protein (g)</Label>
                  <Input type="number" step="0.1" className="rounded-xl bg-background/50" {...register("protein")} />
                </div>
                <div className="space-y-2">
                  <Label>Carbs (g)</Label>
                  <Input type="number" step="0.1" className="rounded-xl bg-background/50" {...register("carbs")} />
                </div>
                <div className="space-y-2">
                  <Label>Fats (g)</Label>
                  <Input type="number" step="0.1" className="rounded-xl bg-background/50" {...register("fats")} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Photo (optional)</Label>
                <Input
                  type="file"
                  accept="image/*"
                  className="rounded-xl bg-background/50"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                />
              </div>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-xl bg-gradient-to-r from-emerald-glow to-cyan-glow text-white"
              >
                {isSubmitting ? "Saving..." : editingMeal ? "Update Meal" : "Add Meal"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Daily Macro Totals */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {macroCards.map((card) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card rounded-2xl p-4"
          >
            <div className="flex items-center gap-2 mb-2">
              <card.icon className={`h-4 w-4 ${card.color}`} />
              <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                {card.label}
              </span>
            </div>
            <p className="text-2xl font-bold">
              {card.value}
              <span className="text-sm font-normal text-muted-foreground ml-1">
                {card.unit}
              </span>
            </p>
          </motion.div>
        ))}
      </div>

      {/* Meal List */}
      <div className="space-y-3">
        <AnimatePresence>
          {meals.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card rounded-2xl p-12 text-center"
            >
              <UtensilsCrossed className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-1">No meals logged</h3>
              <p className="text-sm text-muted-foreground">
                Start tracking your nutrition by adding your first meal.
              </p>
            </motion.div>
          ) : (
            meals.map((meal, i) => (
              <motion.div
                key={meal.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -100 }}
                transition={{ delay: i * 0.05 }}
                className="glass-card rounded-2xl p-4 flex items-center justify-between group hover:border-emerald-glow/20 transition-all"
              >
                <div className="flex items-center gap-4">
                  {meal.image_url ? (
                    <img
                      src={meal.image_url}
                      alt={meal.meal_name}
                      className="w-14 h-14 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-emerald-glow/20 to-cyan-glow/20 flex items-center justify-center">
                      <ImageIcon className="h-6 w-6 text-emerald-glow/50" />
                    </div>
                  )}
                  <div>
                    <p className="font-semibold">{meal.meal_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(meal.meal_time)} at {formatTime(meal.meal_time)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="hidden sm:flex items-center gap-4 text-xs text-muted-foreground">
                    <span>{meal.calories} kcal</span>
                    <span>P: {meal.protein}g</span>
                    <span>C: {meal.carbs}g</span>
                    <span>F: {meal.fats}g</span>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-lg"
                      onClick={() => openEdit(meal)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-lg text-destructive"
                      onClick={() => handleDelete(meal.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
