import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const signUpSchema = z.object({
  full_name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string().min(6, "Please confirm your password"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

export const profileSchema = z.object({
  full_name: z.string().min(2, "Name must be at least 2 characters"),
  age: z.coerce.number().min(1).max(150).optional().nullable(),
  gender: z.string().optional().nullable(),
  height_cm: z.coerce.number().min(1).max(300).optional().nullable(),
  weight_kg: z.coerce.number().min(1).max(500).optional().nullable(),
  health_goal: z.string().optional().nullable(),
});

export const mealSchema = z.object({
  meal_name: z.string().min(1, "Meal name is required"),
  calories: z.coerce.number().min(0, "Calories must be positive"),
  protein: z.coerce.number().min(0, "Protein must be positive"),
  carbs: z.coerce.number().min(0, "Carbs must be positive"),
  fats: z.coerce.number().min(0, "Fats must be positive"),
  meal_time: z.string().optional(),
});

export const habitSchema = z.object({
  title: z.string().min(1, "Habit name is required"),
  target_frequency: z.coerce.number().min(1).max(7).default(1),
});

export const symptomSchema = z.object({
  symptom_name: z.string().min(1, "Symptom name is required"),
  severity: z.coerce.number().min(1).max(10),
  duration: z.string().optional(),
  notes: z.string().optional(),
});

export const milestoneSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  category: z.string().optional(),
  milestone_date: z.string().min(1, "Date is required"),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type SignUpFormData = z.infer<typeof signUpSchema>;
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;
export type ProfileFormData = z.infer<typeof profileSchema>;
export type MealFormData = z.infer<typeof mealSchema>;
export type HabitFormData = z.infer<typeof habitSchema>;
export type SymptomFormData = z.infer<typeof symptomSchema>;
export type MilestoneFormData = z.infer<typeof milestoneSchema>;
