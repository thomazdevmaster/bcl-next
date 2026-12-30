export const NOTIFICATION_TYPES = [
  "signup_approval_pending",
  "signup_incomplete",
  "signup_completed",
  "password_changed",
  "password_reset_pending",
  "admin_message",
  "blog_post_published",
  "agenda_event_published",
  "repertoire_song_created",
  "document_file",
  "poll_published",
  "poll_results_available",
  "internal_agenda_invitation",
  "internal_agenda_cancelled",
  "board_message",
  "rehearsal_reminder",
  "associate_profile_updated",
  "registration_expiring",
  "registration_expired",
  "registration_inactive",
  "privacy_request_received",
  "community_story_submitted",
  "community_story_awaiting_author",
  "community_story_revision_requested",
  "community_story_published",
] as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

/** Rótulo curto do tipo, exibido na caixa e no centro de notificações. */
export const NOTIFICATION_TYPE_LABELS: Record<NotificationType, string> = {
  signup_approval_pending: "Cadastro",
  signup_incomplete: "Cadastro",
  signup_completed: "Cadastro",
  password_changed: "Conta",
  password_reset_pending: "Conta",
  admin_message: "Aviso",
  blog_post_published: "Blog",
  agenda_event_published: "Agenda",
  repertoire_song_created: "Repertório",
  document_file: "Documento",
  poll_published: "Enquete",
  poll_results_available: "Enquete",
  internal_agenda_invitation: "Agenda interna",
  internal_agenda_cancelled: "Agenda interna",
  board_message: "Aviso",
  rehearsal_reminder: "Ensaio",
  associate_profile_updated: "Associado",
  registration_expiring: "Cadastro",
  registration_expired: "Cadastro",
  registration_inactive: "Cadastro",
  privacy_request_received: "LGPD",
  community_story_submitted: "Relatos da comunidade",
  community_story_awaiting_author: "Relatos da comunidade",
  community_story_revision_requested: "Relatos da comunidade",
  community_story_published: "Relatos da comunidade",
};

export function notificationTypeLabel(
  type: string | null | undefined,
): string {
  if (!type) return "Aviso";
  if ((NOTIFICATION_TYPES as readonly string[]).includes(type)) {
    return NOTIFICATION_TYPE_LABELS[type as NotificationType];
  }
  return "Aviso";
}

export type NotificationItem = {
  id: number;
  type: NotificationType;
  title: string;
  body: string;
  targetUrl: string | null;
  payload: Record<string, unknown> | null;
  actorUserId: number | null;
  createdAt: string;
  readAt: string | null;
  archived: boolean;
};

export type NotificationPage = {
  items: NotificationItem[];
  nextCursor: number | null;
  hasMore: boolean;
};

export type NotificationCenterPage = {
  items: NotificationItem[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export type NotificationBulkAction = "read" | "unread" | "remove";

export type NotificationPreferences = {
  type: NotificationType;
  portalEnabled: boolean;
  emailEnabled: boolean;
  pushEnabled: boolean;
  whatsappEnabled: boolean;
};

export type PushSubscriptionStatus = {
  subscribed: boolean;
  pushConfigured: boolean;
};

export type VapidPublicKeyResponse = {
  publicKey: string;
};

export type NotificationRecipient = {
  id: number;
  username: string;
  name: string;
};

export type NotificationEmailFailure = {
  outboxId: number;
  notificationId: number;
  recipientId: number;
  recipientName: string;
  recipientEmail: string | null;
  attemptCount: number;
  lastError: string | null;
};

export type NotificationReadReceipt = {
  recipientId: number;
  recipientName: string;
  recipientUsername: string;
  readAt: string | null;
};
