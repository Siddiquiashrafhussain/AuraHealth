import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getInitials(name: string): string {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
}

export function formatTime(date: string | Date): string {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(date));
}

export function getSupabaseStorageUrl(bucket: string, path: string): string {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${bucket}/${path}`;
}

export function calculateStreak(logs: Array<{ log_date: string; completed: boolean }>): number {
  if (!logs || logs.length === 0) return 0;

  const completedDates = logs
    .filter((l) => l.completed)
    .map((l) => l.log_date)
    .sort()
    .reverse();

  if (completedDates.length === 0) return 0;

  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < completedDates.length; i++) {
    const expectedDate = new Date(today);
    expectedDate.setDate(expectedDate.getDate() - i);
    const expectedStr = expectedDate.toISOString().split("T")[0];

    if (completedDates.includes(expectedStr)) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

export function generateSOAPNote(symptom: {
  symptom_name: string;
  severity: number;
  duration?: string | null;
  notes?: string | null;
}) {
  const severityLabel =
    symptom.severity <= 3
      ? "mild"
      : symptom.severity <= 6
      ? "moderate"
      : "severe";

  return {
    subjective: `Patient reports ${symptom.symptom_name}${
      symptom.notes ? `. Additional notes: ${symptom.notes}` : ""
    }`,
    objective: `Severity: ${symptom.severity}/10 (${severityLabel})${
      symptom.duration ? `. Duration: ${symptom.duration}` : ""
    }`,
    assessment: `Patient is experiencing ${severityLabel} ${symptom.symptom_name}${
      symptom.severity >= 7
        ? ". This warrants close monitoring and potential medical consultation."
        : symptom.severity >= 4
        ? ". Continue monitoring and implement symptom management strategies."
        : ". Likely manageable with self-care and lifestyle adjustments."
    }`,
    plan: generatePlan(symptom.severity),
  };
}

function generatePlan(severity: number): string {
  if (severity >= 7) {
    return "1. Schedule appointment with healthcare provider\n2. Monitor symptoms closely and document changes\n3. Rest and adequate hydration\n4. Avoid aggravating activities\n5. Follow up within 48 hours if no improvement";
  } else if (severity >= 4) {
    return "1. Monitor symptoms for 48-72 hours\n2. Rest and maintain hydration\n3. Over-the-counter remedies as appropriate\n4. Seek medical attention if symptoms worsen\n5. Continue tracking in health journal";
  } else {
    return "1. Continue daily monitoring\n2. Maintain healthy lifestyle habits\n3. Stay hydrated and get adequate rest\n4. Note any changes in severity\n5. No immediate medical action required";
  }
}
