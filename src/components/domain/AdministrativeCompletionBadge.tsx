import { ADMINISTRATIVE_COMPLETION_BADGE } from "@/domains/users/administrativeCompletionBadge";
import type { AdministrativeCompletionStatus } from "@/domains/users/administrativeCompletion";

export function AdministrativeCompletionBadge({
  status,
}: {
  status: AdministrativeCompletionStatus;
}) {
  const badge = ADMINISTRATIVE_COMPLETION_BADGE[status];
  return <span className={badge.className}>{badge.label}</span>;
}