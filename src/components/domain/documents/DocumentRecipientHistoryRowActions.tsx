"use client";

import { TableRowActions } from "@/components/tables/core/TableRowActions";
import type { TableRowAction } from "@/components/tables/core/table-actions";
import { canResendNotificationToRecipient } from "@/domains/documents/recipientNotification";
import type { RecipientNotificationHistoryRow } from "@/domains/documents/recipientNotificationHistory";
import { recipientAwarenessSituation } from "@/domains/documents/recipientNotificationHistory";
import type { DocumentRecipientStatus } from "@/domains/documents/types";

export function DocumentRecipientHistoryRowActions({
  row,
  requiresAwareness,
  canManageResend,
  canIgnoreAwareness,
  onRequestResend,
  onRequestIgnore,
}: {
  row: RecipientNotificationHistoryRow;
  requiresAwareness: boolean;
  canManageResend: boolean;
  canIgnoreAwareness: boolean;
  onRequestResend: (recipient: DocumentRecipientStatus) => void;
  onRequestIgnore: (recipient: DocumentRecipientStatus) => void;
}) {
  if (!row.isLatestForRecipient) {
    return null;
  }

  const recipient = row.recipient;
  const recipientLabel =
    recipient.displayName?.trim() ||
    recipient.username?.trim() ||
    `usuário ${recipient.userId}`;
  const situation = recipientAwarenessSituation(row, requiresAwareness);
  const pendingAwareness = situation === "pending";

  const actions: TableRowAction[] = [];

  if (
    canResendNotificationToRecipient(recipient, {
      canManage: canManageResend,
      publishedWithFile: true,
    })
  ) {
    actions.push({
      id: "resend",
      label: `Reenviar notificação para ${recipientLabel}`,
      icon: "forward_to_inbox",
      onSelect: () => onRequestResend(recipient),
    });
  }

  if (canIgnoreAwareness && pendingAwareness) {
    actions.push({
      id: "ignore-awareness",
      label: `Ignorar ciência de ${recipientLabel}`,
      icon: "block",
      onSelect: () => onRequestIgnore(recipient),
    });
  }

  return <TableRowActions actions={actions} />;
}