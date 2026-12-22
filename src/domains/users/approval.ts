export function isAwaitingApprovalStatus(
  status: string | null | undefined,
): boolean {
  return status === "awaiting_approval" || status === "pending";
}