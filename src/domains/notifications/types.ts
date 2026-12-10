export const NOTIFICATION_TYPES = [
  "signup_approval_pending",
  "signup_incomplete",
  "signup_completed",
  "password_changed",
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
] as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export const NOTIFICATION_TYPE_LABELS: Record<NotificationType, string> = {
  signup_approval_pending: "Cadastro aguardando aprovação",
  signup_incomplete: "Cadastro incompleto",
  signup_completed: "Novo cadastro concluído",
  password_changed: "Senha alterada",
  admin_message: "Alertas enviados pela gestão",
  blog_post_published: "Publicações do blog",
  agenda_event_published: "Novidades da agenda",
  repertoire_song_created: "Músicas do repertório",
  document_file: "Arquivo da secretaria",
  poll_published: "Enquete",
  poll_results_available: "Resultados da enquete",
  internal_agenda_invitation: "Convite da secretaria",
  internal_agenda_cancelled: "Cancelamento na secretaria",
  board_message: "Mensagem da diretoria",
  rehearsal_reminder: "Lembrete de ensaio",
  associate_profile_updated: "Atualização de associado",
  registration_expiring: "Cadastro próximo de vencer",
  registration_expired: "Cadastro vencido",
  registration_inactive: "Cadastro inativo",
};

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
