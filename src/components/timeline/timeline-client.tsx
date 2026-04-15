"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Clock, Trash2, Dumbbell, Apple, Stethoscope, Brain, Scale, Target, MoreHorizontal } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { milestoneSchema, type MilestoneFormData } from "@/lib/validators";
import { createMilestone, deleteMilestone } from "@/actions/timeline";
import { MILESTONE_CATEGORIES } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import type { Milestone } from "@/types";

interface TimelineClientProps {
  initialMilestones: Milestone[];
}

const categoryIcons: Record<string, React.ElementType> = {
  Exercise: Dumbbell,
  Diet: Apple,
  Medical: Stethoscope,
  "Mental Health": Brain,
  Weight: Scale,
  Habit: Target,
  Other: MoreHorizontal,
};

const categoryColors: Record<string, string> = {
  Exercise: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  Diet: "bg-green-500/20 text-green-400 border-green-500/30",
  Medical: "bg-red-500/20 text-red-400 border-red-500/30",
  "Mental Health": "bg-purple-500/20 text-purple-400 border-purple-500/30",
  Weight: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  Habit: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  Other: "bg-gray-500/20 text-gray-400 border-gray-500/30",
};

export function TimelineClient({ initialMilestones }: TimelineClientProps) {
  const [milestones, setMilestones] = useState(initialMilestones);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<MilestoneFormData>({
    resolver: zodResolver(milestoneSchema),
  });

  const onSubmit = async (data: MilestoneFormData) => {
    setIsSubmitting(true);
    const result = await createMilestone(data);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("Milestone added!");
      setDialogOpen(false);
      reset();
      router.refresh();
    }
    setIsSubmitting(false);
  };

  const handleDelete = async (id: string) => {
    setMilestones((prev) => prev.filter((m) => m.id !== id));
    const result = await deleteMilestone(id);
    if (result.error) {
      toast.error(result.error);
      router.refresh();
    } else {
      toast.success("Milestone removed");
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
          <h1 className="text-2xl font-bold">Health Journey</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Track your wellness milestones over time
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger render={<Button className="rounded-xl bg-gradient-to-r from-cyan-glow to-purple-glow text-white" />}>
              <Plus className="mr-2 h-4 w-4" /> Add Milestone
          </DialogTrigger>
          <DialogContent className="glass-card rounded-2xl border-border/30 max-w-md">
            <DialogHeader>
              <DialogTitle>Add Milestone</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input className="rounded-xl bg-background/50" {...register("title")} placeholder="e.g., Ran my first 5K" />
                {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Date</Label>
                <Input type="date" className="rounded-xl bg-background/50" {...register("milestone_date")} />
                {errors.milestone_date && <p className="text-xs text-destructive">{errors.milestone_date.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Controller
                  name="category"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="rounded-xl bg-background/50">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        {MILESTONE_CATEGORIES.map((cat) => (
                          <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              <div className="space-y-2">
                <Label>Description (optional)</Label>
                <Textarea className="rounded-xl bg-background/50 min-h-[80px]" {...register("description")} placeholder="What makes this milestone special?" />
              </div>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-xl bg-gradient-to-r from-cyan-glow to-purple-glow text-white"
              >
                {isSubmitting ? "Adding..." : "Add Milestone"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Timeline */}
      {milestones.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass-card rounded-2xl p-12 text-center"
        >
          <Clock className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-1">No milestones yet</h3>
          <p className="text-sm text-muted-foreground">
            Add your first milestone to start your health journey.
          </p>
        </motion.div>
      ) : (
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-6 top-0 bottom-0 w-px bg-gradient-to-b from-emerald-glow via-cyan-glow to-purple-glow opacity-30" />

          <AnimatePresence>
            {milestones.map((milestone, i) => {
              const IconComp = categoryIcons[milestone.category || "Other"] || MoreHorizontal;
              const colorClass = categoryColors[milestone.category || "Other"] || categoryColors.Other;

              return (
                <motion.div
                  key={milestone.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  transition={{ delay: i * 0.1 }}
                  className="relative pl-16 pb-8 group"
                >
                  {/* Timeline dot */}
                  <div className="absolute left-3.5 w-5 h-5 rounded-full bg-gradient-to-br from-emerald-glow to-cyan-glow border-4 border-background" />

                  {/* Content card */}
                  <div className="glass-card rounded-2xl p-5 hover:border-emerald-glow/20 transition-all">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge
                            variant="outline"
                            className={`rounded-lg text-xs ${colorClass}`}
                          >
                            <IconComp className="h-3 w-3 mr-1" />
                            {milestone.category || "Other"}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {formatDate(milestone.milestone_date)}
                          </span>
                        </div>
                        <h3 className="font-semibold text-lg">{milestone.title}</h3>
                        {milestone.description && (
                          <p className="text-sm text-muted-foreground mt-1">
                            {milestone.description}
                          </p>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-lg text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => handleDelete(milestone.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
}
