"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Target, Trash2, Check, Flame } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { habitSchema, type HabitFormData } from "@/lib/validators";
import { createHabit, deleteHabit, toggleHabitLog } from "@/actions/habits";
import { calculateStreak } from "@/lib/utils";
import type { HabitWithLogs } from "@/types";
import { VirtualGarden } from "@/components/habits/virtual-garden";

interface HabitsClientProps {
  initialHabits: HabitWithLogs[];
}

export function HabitsClient({ initialHabits }: HabitsClientProps) {
  const [habits, setHabits] = useState(initialHabits);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  const today = new Date().toISOString().split("T")[0];

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<HabitFormData>({
    resolver: zodResolver(habitSchema) as any,
    defaultValues: { title: "", target_frequency: 1 },
  });

  // Calculate completion percentage
  const todayLogs = habits.filter((h) =>
    h.habit_logs?.some(
      (l) => l.log_date === today && l.completed
    )
  );
  const completionPct =
    habits.length > 0
      ? Math.round((todayLogs.length / habits.length) * 100)
      : 0;

  const onSubmit = async (data: HabitFormData) => {
    setIsSubmitting(true);
    const result = await createHabit(data);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("Habit created!");
      setDialogOpen(false);
      reset();
      router.refresh();
    }
    setIsSubmitting(false);
  };

  const handleToggle = async (habitId: string) => {
    // Optimistic update
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== habitId) return h;
        const existingLog = h.habit_logs?.find((l) => l.log_date === today);
        if (existingLog) {
          return {
            ...h,
            habit_logs: h.habit_logs.map((l) =>
              l.log_date === today ? { ...l, completed: !l.completed } : l
            ),
          };
        } else {
          return {
            ...h,
            habit_logs: [
              ...(h.habit_logs || []),
              { id: "temp", habit_id: habitId, completed: true, log_date: today },
            ],
          };
        }
      })
    );

    const result = await toggleHabitLog(habitId, today);
    if (result.error) {
      toast.error(result.error);
      router.refresh();
    }
  };

  const handleDelete = async (id: string) => {
    setHabits((prev) => prev.filter((h) => h.id !== id));
    const result = await deleteHabit(id);
    if (result.error) {
      toast.error(result.error);
      router.refresh();
    } else {
      toast.success("Habit deleted");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Habit Tracker</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Build healthy routines and watch your garden grow
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger render={<Button className="rounded-xl bg-gradient-to-r from-purple-glow to-cyan-glow text-white" />}>
              <Plus className="mr-2 h-4 w-4" /> New Habit
          </DialogTrigger>
          <DialogContent className="glass-card rounded-2xl border-border/30 max-w-sm">
            <DialogHeader>
              <DialogTitle>Create New Habit</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label>Habit Name</Label>
                <Input className="rounded-xl bg-background/50" {...register("title")} placeholder="e.g., Drink 8 glasses of water" />
                {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Target (days/week)</Label>
                <Input type="number" min={1} max={7} className="rounded-xl bg-background/50" {...register("target_frequency")} />
              </div>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-xl bg-gradient-to-r from-purple-glow to-cyan-glow text-white"
              >
                {isSubmitting ? "Creating..." : "Create Habit"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Virtual Garden + Completion */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <VirtualGarden completionPct={completionPct} />

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card rounded-2xl p-6"
        >
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Target className="h-5 w-5 text-emerald-glow" />
            Today&apos;s Progress
          </h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-muted-foreground">Completion</span>
                <span className="font-semibold">{completionPct}%</span>
              </div>
              <Progress value={completionPct} className="h-3 rounded-full" />
            </div>
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div className="text-center p-3 rounded-xl bg-background/30">
                <p className="text-2xl font-bold text-emerald-glow">
                  {todayLogs.length}
                </p>
                <p className="text-xs text-muted-foreground">Completed</p>
              </div>
              <div className="text-center p-3 rounded-xl bg-background/30">
                <p className="text-2xl font-bold">{habits.length}</p>
                <p className="text-xs text-muted-foreground">Total Habits</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Habit List */}
      <div className="space-y-3">
        <AnimatePresence>
          {habits.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card rounded-2xl p-12 text-center"
            >
              <Target className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-1">No habits yet</h3>
              <p className="text-sm text-muted-foreground">
                Create your first habit and start building a routine.
              </p>
            </motion.div>
          ) : (
            habits.map((habit, i) => {
              const isCompletedToday = habit.habit_logs?.some(
                (l) => l.log_date === today && l.completed
              );
              const streak = calculateStreak(habit.habit_logs || []);

              return (
                <motion.div
                  key={habit.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  transition={{ delay: i * 0.05 }}
                  className={`glass-card rounded-2xl p-4 flex items-center justify-between group transition-all ${
                    isCompletedToday ? "border-emerald-glow/30" : ""
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => handleToggle(habit.id)}
                      className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                        isCompletedToday
                          ? "bg-gradient-to-br from-emerald-glow to-cyan-glow text-white"
                          : "bg-background/50 border border-border/50 hover:border-emerald-glow/50"
                      }`}
                    >
                      {isCompletedToday && <Check className="h-5 w-5" />}
                    </button>
                    <div>
                      <p
                        className={`font-semibold ${
                          isCompletedToday
                            ? "line-through text-muted-foreground"
                            : ""
                        }`}
                      >
                        {habit.title}
                      </p>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-xs text-muted-foreground">
                          {habit.target_frequency}x/week
                        </span>
                        {streak > 0 && (
                          <span className="text-xs text-orange-400 flex items-center gap-1">
                            <Flame className="h-3 w-3" />
                            {streak} day streak
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-lg text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => handleDelete(habit.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
