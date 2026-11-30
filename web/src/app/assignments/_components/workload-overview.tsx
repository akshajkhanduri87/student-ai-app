import { StatsBand } from "./ui/stats-band";
import { isAssignmentOverdue, type Assignment } from "../_lib/assignments";

export function workloadCounts(assignments: readonly Assignment[], today: string) {
  const end = new Date(today + "T00:00:00Z");
  end.setUTCDate(end.getUTCDate() + 7);
  const lastDay = end.toISOString().slice(0, 10);
  const counts = { pending: 0, soon: 0, overdue: 0, completed: 0 };
  for (const assignment of assignments) {
    if (assignment.status === "completed") {
      counts.completed++;
      continue;
    }
    counts.pending++;
    if (isAssignmentOverdue(assignment, today)) counts.overdue++;
    else if (assignment.dueDate <= lastDay) counts.soon++;
  }
  return counts;
}

export function WorkloadOverview({ counts }: { counts: ReturnType<typeof workloadCounts> | null }) {
  return <StatsBand stats={[
    { key: "pending", label: "Pending", value: counts?.pending },
    { key: "soon", label: "Due soon", detail: "Today + next 7 days", value: counts?.soon },
    { key: "overdue", label: "Overdue", value: counts?.overdue },
    { key: "completed", label: "Completed", value: counts?.completed },
  ]} />;
}
