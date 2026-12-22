import type { SessionUser } from "@/contexts/AuthContext";
import { apiFetch } from "@/lib/api";
import { isAwaitingApprovalStatus } from "@/domains/users/approval";

export function hasOpenSignupPendency(
  user: Pick<SessionUser, "approvalStatus" | "signupPendencyMessage"> | null | undefined,
): boolean {
  if (!user || !isAwaitingApprovalStatus(user.approvalStatus ?? "")) {
    return false;
  }
  const message = user.signupPendencyMessage?.trim();
  return Boolean(message);
}

export async function resubmitSignupForReview(
  message?: string,
): Promise<SessionUser> {
  const trimmed = message?.trim() ?? "";
  return apiFetch<SessionUser>("/auth/me/signup-resubmit", {
    method: "POST",
    body: JSON.stringify({
      message: trimmed.length > 0 ? trimmed : undefined,
    }),
  });
}