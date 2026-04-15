import { getSymptoms } from "@/actions/symptoms";
import { SymptomsClient } from "@/components/symptoms/symptoms-client";

export default async function SymptomsPage() {
  const symptoms = await getSymptoms();

  return <SymptomsClient initialSymptoms={symptoms} />;
}
