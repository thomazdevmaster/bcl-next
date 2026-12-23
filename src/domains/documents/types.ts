export type DocumentVisibility =
  | "internal"
  | "public_transparency"
  | "public_legal";

export const DOCUMENT_VISIBILITY_LABEL: Record<DocumentVisibility, string> = {
  internal: "Interno",
  public_transparency: "Transparência pública",
  public_legal: "Documento legal público",
};

export const DOCUMENT_VISIBILITY_OPTIONS = (
  Object.entries(DOCUMENT_VISIBILITY_LABEL) as [DocumentVisibility, string][]
).map(([value, label]) => ({ value, label, icon: "visibility" }));

export interface DocumentCategory {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  active: boolean;
  defaultVisibility?: DocumentVisibility | null;
  icon?: string | null;
  sortOrder?: number | null;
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
  awarenessDeclined?: boolean;
  awarenessDeclineJustification?: string | null;
  pendingAwareness?: boolean;
  attendanceConfirmed?: boolean;
  pendingAttendance?: boolean;
  awarenessTotal?: number;
  awarenessConfirmedCount?: number;
  awarenessPendingCount?: number;
  awarenessIgnoredCount?: number;
  awarenessDeclinedCount?: number;
  attendanceTotal?: number;
  attendanceConfirmedCount?: number;
  attendancePendingCount?: number;
  visibility?: DocumentVisibility;
  documentCode?: string | null;
  currentVersionCode?: string | null;
  currentVersionId?: number | null;
  sha256?: string | null;
  referenceYear?: number | null;
  effectiveFrom?: string | null;
  effectiveUntil?: string | null;
  templateId?: number | null;
  versionCode?: string | null;
}

export type TemplateVersionStatus = "draft" | "published" | "archived";

export type DocumentTemplateFragmentKind = "header" | "footer";

export type FooterPageNumberFormat =
  | "pagina_of_total"
  | "pag_of_total"
  | "slash"
  | "p_short"
  | "number_only";

export type FooterSlotPosition = "left" | "center" | "right";

export interface DocumentFooterConfig {
  text?: string;
  textPosition?: FooterSlotPosition;
  showTimestamp?: boolean;
  timestampPosition?: FooterSlotPosition;
  showPageNumber?: boolean;
  pageNumberPosition?: FooterSlotPosition;
  pageNumberFormat?: FooterPageNumberFormat;
}

export interface DocumentTemplateFragment {
  id: number;
  kind: DocumentTemplateFragmentKind;
  title: string;
  html: string;
  config?: DocumentFooterConfig & Record<string, unknown>;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy?: string | null;
  updatedBy?: string | null;
}

export interface DocumentWatermarkSettings {
  enabled: boolean;
  text: string;
  imageUrl?: string;
  opacity?: number;
}

export interface DocumentPageSettings {
  omitHeaderOnFirstPage?: boolean;
  headerExcludedPages?: number[];
  watermark?: DocumentWatermarkSettings;
}

export type TemplateFormFieldType =
  | "text"
  | "textarea"
  | "number"
  | "date"
  | "boolean"
  | "cpf"
  | "email"
  | "phone"
  | "list";

export interface TemplateFormField {
  key: string;
  label: string;
  type: TemplateFormFieldType;
  maxLength: number;
  required: boolean;
  minItems?: number;
  maxItems?: number;
  itemFields?: TemplateFormField[];
}

export interface TemplateFormSchema {
  fields: TemplateFormField[];
}

export interface DocumentTemplateVersion {
  id: number;
  templateId: number;
  major: number;
  minor: number;
  patch: number;
  versionCode: string;
  status: TemplateVersionStatus;
  bodyHtml: string;
  headerHtml?: string | null;
  footerHtml?: string | null;
  headerFragmentId?: number | null;
  footerFragmentId?: number | null;
  pageSettings?: DocumentPageSettings | null;
  variablesSchema?: unknown;
  formSchema?: TemplateFormSchema | unknown;
  changeSummary?: string | null;
  approvedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  createdBy?: string | null;
}

export interface DocumentTemplate {
  id: number;
  code?: string | null;
  name: string;
  slug: string;
  categoryId: number;
  categoryName?: string;
  description?: string | null;
  hasForm: boolean;
  active: boolean;
  currentVersionId?: number | null;
  latestPublishedVersionId?: number | null;
  latestPublishedVersionCode?: string | null;
  createdAt: string;
  updatedAt: string;
  createdBy?: string | null;
  updatedBy?: string | null;
  versions?: DocumentTemplateVersion[];
}

export interface DocumentGlobalVariable {
  id: number;
  key: string;
  value: string;
  resolvedValue: string;
  description?: string | null;
  updatedAt?: string | null;
}

export interface DocumentVersionRecord {
  id: number;
  documentId: number;
  major: number;
  minor: number;
  patch: number;
  versionCode: string;
  source?: string | null;
  templateVersionId?: number | null;
  originalFilename?: string | null;
  contentType?: string | null;
  fileSizeBytes?: number | null;
  sha256Hash?: string | null;
  changeReason?: string | null;
  createdAt: string;
}

export interface PublicTransparencyDocument {
  id: number;
  title: string;
  description?: string | null;
  categoryId: number;
  categoryName?: string;
  categorySlug?: string;
  visibility: DocumentVisibility;
  documentCode?: string | null;
  referenceYear?: number | null;
  effectiveFrom?: string | null;
  effectiveUntil?: string | null;
  publishedAt?: string | null;
  versionCode?: string | null;
  sha256?: string | null;
  fileUrl: string;
  /** Corpo HTML da versão publicada (mesmo conteúdo base do PDF), quando disponível. */
  bodyHtml?: string | null;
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
  awarenessDeclined?: boolean;
  awarenessDeclineJustification?: string | null;
  awarenessDeclinedAt?: string | null;
}

export interface DocumentRecipientStatus {
  userId: number;
  displayName?: string | null;
  username?: string | null;
  lastSeenAt?: string | null;
  notifications?: DocumentRecipientNotificationRef[];
  requiresAwareness?: boolean;
  aware?: boolean;
  awareAt?: string | null;
  awarenessIgnored?: boolean;
  awarenessIgnoreJustification?: string | null;
  awarenessIgnoredAt?: string | null;
  awarenessDeclined?: boolean;
  awarenessDeclineJustification?: string | null;
  awarenessDeclinedAt?: string | null;
  requiresAttendance?: boolean;
  attendanceConfirmed?: boolean;
  attendanceConfirmedAt?: string | null;
}

export interface DocumentRecipientsResponse {
  recipients: DocumentRecipientStatus[];
  awarenessPending?: number;
  awarenessConfirmed?: number;
  awarenessIgnored?: number;
  awarenessDeclined?: number;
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