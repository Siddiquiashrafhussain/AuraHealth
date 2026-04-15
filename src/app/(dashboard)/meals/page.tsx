import { getMeals } from "@/actions/meals";
import { MealsClient } from "@/components/meals/meals-client";

export default async function MealsPage() {
  const meals = await getMeals();

  return <MealsClient initialMeals={meals} />;
}
