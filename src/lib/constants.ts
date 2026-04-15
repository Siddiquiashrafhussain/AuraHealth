export const NAV_ITEMS = [
  { title: "Dashboard", href: "/dashboard", icon: "LayoutDashboard" },
  { title: "Meals", href: "/meals", icon: "UtensilsCrossed" },
  { title: "Habits", href: "/habits", icon: "Target" },
  { title: "Symptoms", href: "/symptoms", icon: "HeartPulse" },
  { title: "Timeline", href: "/timeline", icon: "Clock" },
  { title: "Settings", href: "/settings", icon: "Settings" },
] as const;

export const HEALTH_GOALS = [
  "Lose Weight",
  "Gain Muscle",
  "Improve Fitness",
  "Better Sleep",
  "Reduce Stress",
  "Eat Healthier",
  "Build Habits",
  "Overall Wellness",
] as const;

export const GENDER_OPTIONS = [
  "Male",
  "Female",
  "Non-binary",
  "Prefer not to say",
] as const;

export const MILESTONE_CATEGORIES = [
  "Diet",
  "Exercise",
  "Medical",
  "Mental Health",
  "Weight",
  "Habit",
  "Other",
] as const;

export const GARDEN_STAGES = [
  { min: 0, max: 25, label: "Seed", emoji: "🌱" },
  { min: 26, max: 50, label: "Sprout", emoji: "🌿" },
  { min: 51, max: 75, label: "Plant", emoji: "🌳" },
  { min: 76, max: 100, label: "Tree", emoji: "🌲" },
] as const;
