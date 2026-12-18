import type { DocumentRecipientStatus } from "@/domains/documents/types";

export function canResendNotificationToRecipient(
  recipient: DocumentRecipientStatus,
  options: { canManage: boolean; publishedWithFile: boolean },
): boolean {
  if (!options.canManage || !options.publishedWithFile) {
    return false;
  }
  if (
    recipient.requiresAwareness &&
    (recipient.aware || recipient.awarenessDeclined)
  ) {
    return false;
  }
  return true;
}