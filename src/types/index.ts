export interface Profile {
  id: string;
  full_name: string | null;
  age: number | null;
  gender: string | null;
  height_cm: number | null;
  weight_kg: number | null;
  health_goal: string | null;
  avatar_url: string | null;
  created_at: string;
}

export interface Meal {
  id: string;
  user_id: string;
  meal_name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  image_url: string | null;
  meal_time: string;
  created_at: string;
}

export interface Habit {
  id: string;
  user_id: string;
  title: string;
  target_frequency: number;
  created_at: string;
}

export interface HabitLog {
  id: string;
  habit_id: string;
  completed: boolean;
  log_date: string;
}

export interface HabitWithLogs extends Habit {
  habit_logs: HabitLog[];
}

export interface Symptom {
  id: string;
  user_id: string;
  symptom_name: string;
  severity: number;
  duration: string | null;
  notes: string | null;
  created_at: string;
}

export interface Milestone {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  category: string | null;
  milestone_date: string;
  created_at: string;
}

export interface DashboardStats {
  wellnessScore: number;
  dailyCalories: number;
  caloriesBurned: number;
  waterIntake: number;
  habitCompletion: number;
  weeklyData: WeeklyDataPoint[];
}

export interface WeeklyDataPoint {
  day: string;
  calories: number;
  habits: number;
  score: number;
}
