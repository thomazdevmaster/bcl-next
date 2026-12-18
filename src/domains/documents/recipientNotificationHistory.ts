import type {
  DocumentRecipientNotificationRef,
  DocumentRecipientStatus,
} from "@/domains/documents/types";

export type RecipientNotificationHistoryRow = {
  key: string;
  recipient: DocumentRecipientStatus;
  notification: DocumentRecipientNotificationRef | null;
  isLatestForRecipient: boolean;
};

export type RecipientNotificationHistoryGroup = {
  recipient: DocumentRecipientStatus;
  rows: RecipientNotificationHistoryRow[];
};

function recipientSortLabel(recipient: DocumentRecipientStatus): string {
  return (
    recipient.displayName?.trim() ||
    recipient.username?.trim() ||
    String(recipient.userId)
  );
}

export function buildRecipientNotificationHistory(
  recipients: DocumentRecipientStatus[],
): RecipientNotificationHistoryRow[] {
  const rows: RecipientNotificationHistoryRow[] = [];

  for (const recipient of recipients) {
    const notifications = [...(recipient.notifications ?? [])].sort(
      (a, b) => a.notificationId - b.notificationId,
    );

    if (notifications.length === 0) {
      rows.push({
        key: `recipient-${recipient.userId}`,
        recipient,
        notification: null,
        isLatestForRecipient: true,
      });
      continue;
    }

    notifications.forEach((notification, index) => {
      rows.push({
        key: `${recipient.userId}-${notification.notificationId}`,
        recipient,
        notification,
        isLatestForRecipient: index === notifications.length - 1,
      });
    });
  }

  return rows.sort((left, right) => {
    const nameOrder = recipientSortLabel(left.recipient).localeCompare(
      recipientSortLabel(right.recipient),
      "pt-BR",
    );
    if (nameOrder !== 0) {
      return nameOrder;
    }
    return (
      (right.notification?.notificationId ?? 0) -
      (left.notification?.notificationId ?? 0)
    );
  });
}

export function groupRecipientNotificationHistory(
  rows: RecipientNotificationHistoryRow[],
): RecipientNotificationHistoryGroup[] {
  const groups: RecipientNotificationHistoryGroup[] = [];
  for (const row of rows) {
    const previous = groups[groups.length - 1];
    if (previous && previous.recipient.userId === row.recipient.userId) {
      previous.rows.push(row);
      continue;
    }
    groups.push({ recipient: row.recipient, rows: [row] });
  }
  return groups;
}

export type RecipientAwarenessSituation =
  | "pending"
  | "aware"
  | "declined"
  | "ignored"
  | "unanswered"
  | "none";

export function recipientAwarenessSituation(
  row: RecipientNotificationHistoryRow,
  requiresAwareness: boolean,
): RecipientAwarenessSituation {
  if (!requiresAwareness) {
    return "none";
  }
  const notification = row.notification;
  if (!notification) {
    return row.isLatestForRecipient &&
      row.recipient.awarenessIgnored
      ? "ignored"
      : row.isLatestForRecipient && row.recipient.awarenessDeclined
        ? "declined"
        : row.isLatestForRecipient && row.recipient.aware
          ? "aware"
          : row.isLatestForRecipient
            ? "pending"
            : "none";
  }
  if (notification.awarenessIgnored) {
    return "ignored";
  }
  if (notification.awarenessDeclined) {
    return "declined";
  }
  if (notification.aware) {
    return "aware";
  }
  if (row.isLatestForRecipient) {
    return "pending";
  }
  return "unanswered";
}

export function recipientAwarenessSituationLabel(
  situation: RecipientAwarenessSituation,
): string {
  switch (situation) {
    case "pending":
      return "Aguardando ciência";
    case "aware":
      return "Ciente";
    case "declined":
      return "Não concordou";
    case "ignored":
      return "Ciência ignorada";
    case "unanswered":
      return "Não atendida";
    default:
      return "—";
  }
}