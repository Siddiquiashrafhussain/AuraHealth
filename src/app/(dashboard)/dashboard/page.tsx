import { createClient } from "@/lib/supabase/server";
import { DashboardOverview } from "@/components/dashboard/dashboard-overview";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  // Fetch today's data
  const today = new Date();
  const startOfDay = new Date(today);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(today);
  endOfDay.setHours(23, 59, 59, 999);

  // Parallel fetch for performance
  const [mealsResult, habitsResult, symptomsResult] = await Promise.all([
    supabase
      .from("meals")
      .select("*")
      .eq("user_id", user.id)
      .gte("meal_time", startOfDay.toISOString())
      .lte("meal_time", endOfDay.toISOString()),
    supabase
      .from("habits")
      .select("*, habit_logs(*)")
      .eq("user_id", user.id),
    supabase
      .from("symptoms")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const meals = mealsResult.data || [];
  const habits = habitsResult.data || [];
  const symptoms = symptomsResult.data || [];

  // Calculate stats
  const todayStr = today.toISOString().split("T")[0];
  const dailyCalories = meals.reduce((sum, m) => sum + (m.calories || 0), 0);

  const todayLogs = habits.flatMap((h) =>
    (h.habit_logs || []).filter(
      (l: { log_date: string; completed: boolean }) =>
        l.log_date === todayStr && l.completed
    )
  );
  const habitCompletion =
    habits.length > 0
      ? Math.round((todayLogs.length / habits.length) * 100)
      : 0;

  // Weekly data (last 7 days)
  const weeklyData = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    const dayName = d.toLocaleDateString("en-US", { weekday: "short" });

    const dayMeals = meals.filter((m) => m.meal_time?.startsWith(dateStr));
    const dayCalories = dayMeals.reduce((sum, m) => sum + (m.calories || 0), 0);

    const dayLogs = habits.flatMap((h) =>
      (h.habit_logs || []).filter(
        (l: { log_date: string; completed: boolean }) =>
          l.log_date === dateStr && l.completed
      )
    );
    const dayHabitPct =
      habits.length > 0
        ? Math.round((dayLogs.length / habits.length) * 100)
        : 0;

    weeklyData.push({
      day: dayName,
      calories: dayCalories,
      habits: dayHabitPct,
      score: Math.min(100, Math.round((dayHabitPct * 0.6 + Math.min(dayCalories / 20, 40)))),
    });
  }

  const wellnessScore = Math.min(
    100,
    Math.round(habitCompletion * 0.6 + Math.min(dailyCalories / 20, 40))
  );

  return (
    <DashboardOverview
      stats={{
        wellnessScore,
        dailyCalories,
        caloriesBurned: 0,
        waterIntake: 0,
        habitCompletion,
        weeklyData,
      }}
      recentSymptoms={symptoms}
    />
  );
}
