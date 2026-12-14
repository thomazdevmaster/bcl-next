export interface DocumentCategory {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
}

export type DocumentStatus =
  | "draft"
  | "awaiting_publication"
  | "published"
  | "awaiting_awareness"
  | "awaiting_attendance"
  | "awaiting_signature"
  | "signed"
  | "homologated"
  | "finalized";

export type DocumentSource = "upload" | "generated";

export type DocumentAudienceSnapshot = {
  roleKeys: string[];
  userIds: number[];
  boardMembers: boolean;
  associateCategoryIds: number[];
};

export interface DocumentRecord {
  id: number;
  title: string;
  description?: string | null;
  categoryId: number;
  categoryName?: string;
  notes?: string | null;
  status: DocumentStatus;
  source: DocumentSource;
  hasFile: boolean;
  originalFilename?: string | null;
  fileUrl?: string | null;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
  requiresAwareness?: boolean;
  requiresAttendance?: boolean;
  sendNotification?: boolean;
  notificationTitle?: string | null;
  notificationBody?: string | null;
  awarenessDeadline?: string | null;
  publishedAt?: string | null;
  notificationId?: number | null;
  recipientCount?: number | null;
  internalAgendaItemId?: number | null;
  internalAgendaItemTitle?: string | null;
  audience?: DocumentAudienceSnapshot;
  aware?: boolean;
  awarenessIgnored?: boolean;
  pendingAwareness?: boolean;
  attendanceConfirmed?: boolean;
  pendingAttendance?: boolean;
  awarenessTotal?: number;
  awarenessConfirmedCount?: number;
  awarenessPendingCount?: number;
  awarenessIgnoredCount?: number;
  attendanceTotal?: number;
  attendanceConfirmedCount?: number;
  attendancePendingCount?: number;
}

export interface DocumentRecipientNotificationRef {
  notificationId: number;
  title: string;
  sentAt?: string | null;
  awarenessDeadline?: string | null;
  aware?: boolean;
  awareAt?: string | null;
  awarenessIgnored?: boolean;
  awarenessIgnoreJustification?: string | null;
  awarenessIgnoredAt?: string | null;
}

export interface DocumentRecipientStatus {
  userId: number;
  displayName?: string | null;
  username?: string | null;
  notifications?: DocumentRecipientNotificationRef[];
  requiresAwareness?: boolean;
  aware?: boolean;
  awareAt?: string | null;
  awarenessIgnored?: boolean;
  awarenessIgnoreJustification?: string | null;
  awarenessIgnoredAt?: string | null;
  requiresAttendance?: boolean;
  attendanceConfirmed?: boolean;
  attendanceConfirmedAt?: string | null;
}

export interface DocumentRecipientsResponse {
  recipients: DocumentRecipientStatus[];
  awarenessPending?: number;
  awarenessConfirmed?: number;
  awarenessIgnored?: number;
  attendancePending?: number;
  attendanceConfirmed?: number;
}

export const DOCUMENT_STATUS_LABEL: Record<DocumentStatus, string> = {
  draft: "Rascunho",
  awaiting_publication: "Aguardando publicação",
  published: "Publicado",
  awaiting_awareness: "Aguardando ciência",
  awaiting_attendance: "Aguardando presença",
  awaiting_signature: "Aguardando assinatura",
  signed: "Assinado",
  homologated: "Homologado",
  finalized: "Finalizado",
};

export const DOCUMENT_STATUS_OPTIONS = (
  Object.entries(DOCUMENT_STATUS_LABEL) as [DocumentStatus, string][]
).map(([value, label]) => ({ value, label, icon: "description" }));