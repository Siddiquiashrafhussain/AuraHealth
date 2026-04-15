"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { SymptomFormData } from "@/lib/validators";

export async function getSymptoms() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const { data } = await supabase
    .from("symptoms")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return data || [];
}

export async function createSymptom(formData: SymptomFormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase.from("symptoms").insert({
    user_id: user.id,
    symptom_name: formData.symptom_name,
    severity: formData.severity,
    duration: formData.duration || null,
    notes: formData.notes || null,
  });

  if (error) return { error: error.message };

  revalidatePath("/symptoms");
  return { success: true };
}

export async function deleteSymptom(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase
    .from("symptoms")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/symptoms");
  return { success: true };
}

