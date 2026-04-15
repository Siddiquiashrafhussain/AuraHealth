"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { MilestoneFormData } from "@/lib/validators";

export async function getMilestones() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const { data } = await supabase
    .from("milestones")
    .select("*")
    .eq("user_id", user.id)
    .order("milestone_date", { ascending: false });

  return data || [];
}

export async function createMilestone(formData: MilestoneFormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase.from("milestones").insert({
    user_id: user.id,
    title: formData.title,
    description: formData.description || null,
    category: formData.category || null,
    milestone_date: formData.milestone_date,
  });

  if (error) return { error: error.message };

  revalidatePath("/timeline");
  return { success: true };
}

export async function updateMilestone(id: string, formData: MilestoneFormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase
    .from("milestones")
    .update({
      title: formData.title,
      description: formData.description,
      category: formData.category,
      milestone_date: formData.milestone_date,
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/timeline");
  return { success: true };
}

export async function deleteMilestone(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase
    .from("milestones")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/timeline");
  return { success: true };
}
