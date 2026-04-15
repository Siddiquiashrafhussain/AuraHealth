import { getMilestones } from "@/actions/timeline";
import { TimelineClient } from "@/components/timeline/timeline-client";

export default async function TimelinePage() {
  const milestones = await getMilestones();

  return <TimelineClient initialMilestones={milestones} />;
}
