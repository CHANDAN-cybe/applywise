import Badge from "@/components/ui/Badge";
import { STATUSES } from "@/lib/constants";

export default function StatusBadge({ status }) {
  const match = STATUSES.find((s) => s.value === status) ?? STATUSES[0];
  return <Badge tone={match.tone}>{match.label}</Badge>;
}
