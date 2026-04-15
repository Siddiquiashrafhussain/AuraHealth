"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { MealFormData } from "@/lib/validators";

export async function getMeals(date?: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  let query = supabase
    .from("meals")
    .select("*")
    .eq("user_id", user.id)
    .order("meal_time", { ascending: false });

  if (date) {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);
    query = query.gte("meal_time", start.toISOString()).lte("meal_time", end.toISOString());
  }

  const { data } = await query;
  return data || [];
}

export async function createMeal(formData: MealFormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase.from("meals").insert({
    user_id: user.id,
    meal_name: formData.meal_name,
    calories: formData.calories,
    protein: formData.protein,
    carbs: formData.carbs,
    fats: formData.fats,
    meal_time: formData.meal_time || new Date().toISOString(),
  });

  if (error) return { error: error.message };

  revalidatePath("/meals");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateMeal(id: string, formData: MealFormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase
    .from("meals")
    .update({
      meal_name: formData.meal_name,
      calories: formData.calories,
      protein: formData.protein,
      carbs: formData.carbs,
      fats: formData.fats,
      meal_time: formData.meal_time,
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/meals");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteMeal(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase
    .from("meals")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/meals");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function uploadMealImage(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  const file = formData.get("image") as File;
  if (!file) return { error: "No file provided" };

  const fileExt = file.name.split(".").pop();
  const fileName = `${user.id}/${Date.now()}.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from("meal-images")
    .upload(fileName, file);

  if (uploadError) return { error: uploadError.message };

  const {
    data: { publicUrl },
  } = supabase.storage.from("meal-images").getPublicUrl(fileName);

  return { success: true, url: publicUrl };
}

export async function getDailyMacros(date?: string) {
  const meals = await getMeals(date || new Date().toISOString());
  return {
    calories: meals.reduce((sum, m) => sum + (m.calories || 0), 0),
    protein: meals.reduce((sum, m) => sum + Number(m.protein || 0), 0),
    carbs: meals.reduce((sum, m) => sum + Number(m.carbs || 0), 0),
    fats: meals.reduce((sum, m) => sum + Number(m.fats || 0), 0),
  };
}
