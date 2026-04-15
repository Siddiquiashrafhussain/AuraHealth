import { getHabits } from "@/actions/habits";
import { HabitsClient } from "@/components/habits/habits-client";

export default async function HabitsPage() {
  const habits = await getHabits();

  return <HabitsClient initialHabits={habits} />;
}
