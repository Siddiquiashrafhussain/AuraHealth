"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { HabitFormData } from "@/lib/validators";

export async function getHabits() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const { data } = await supabase
    .from("habits")
    .select("*, habit_logs(*)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  return data || [];
}

export async function createHabit(formData: HabitFormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase.from("habits").insert({
    user_id: user.id,
    title: formData.title,
    target_frequency: formData.target_frequency,
  });

  if (error) return { error: error.message };

  revalidatePath("/habits");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteHabit(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase
    .from("habits")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/habits");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function toggleHabitLog(habitId: string, date: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  // Check if log exists
  const { data: existing } = await supabase
    .from("habit_logs")
    .select("*")
    .eq("habit_id", habitId)
    .eq("log_date", date)
    .single();

  if (existing) {
    // Toggle completion
    const { error } = await supabase
      .from("habit_logs")
      .update({ completed: !existing.completed })
      .eq("id", existing.id);

    if (error) return { error: error.message };
  } else {
    // Create new log
    const { error } = await supabase.from("habit_logs").insert({
      habit_id: habitId,
      completed: true,
      log_date: date,
    });

    if (error) return { error: error.message };
  }

  revalidatePath("/habits");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function getHabitCompletion() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return 0;

  const today = new Date().toISOString().split("T")[0];

  const { data: habits } = await supabase
    .from("habits")
    .select("id")
    .eq("user_id", user.id);

  if (!habits || habits.length === 0) return 0;

  const { data: logs } = await supabase
    .from("habit_logs")
    .select("*")
    .in(
      "habit_id",
      habits.map((h) => h.id)
    )
    .eq("log_date", today)
    .eq("completed", true);

  return Math.round(((logs?.length || 0) / habits.length) * 100);
}

