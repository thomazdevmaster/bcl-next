import { getApiUrl } from "@/config/environment";
import { ApiError, apiAuthHeaders, apiFetch } from "@/lib/api";
import { failureMessage } from "@/lib/userMessages";

import type { DocumentCategory } from "./types";
import type { DocumentCategoryFormValues } from "./schemas/category.schema";
import type { DocumentFormValues } from "./schemas/document.schema";
import type { DocumentPublishPayload } from "./schemas/documentPublish.schema";
import type {
  DocumentRecipientsResponse,
  DocumentRecord,
  DocumentStatus,
  DocumentVersionRecord,
  DocumentVisibility,
  PublicTransparencyDocument,
} from "./types";

export type DocumentListFilters = {
  categoryId?: number | null;
  status?: DocumentStatus | null;
  from?: string;
  to?: string;
  internalAgendaItemId?: number | null;
  visibility?: DocumentVisibility | null;
};

function filtersQuery(filters: DocumentListFilters): string {
  const params = new URLSearchParams();
  if (filters.categoryId) {
    params.set("categoryId", String(filters.categoryId));
  }
  if (filters.status) {
    params.set("status", filters.status);
  }
  if (filters.from?.trim()) {
    params.set("from", filters.from.trim());
  }
  if (filters.to?.trim()) {
    params.set("to", filters.to.trim());
  }
  if (filters.internalAgendaItemId) {
    params.set("internalAgendaItemId", String(filters.internalAgendaItemId));
  }
  if (filters.visibility) {
    params.set("visibility", filters.visibility);
  }
  const query = params.toString();
  return query ? `?${query}` : "";
}

export function listDocumentCategories(): Promise<DocumentCategory[]> {
  return apiFetch<DocumentCategory[]>("/document-categories");
}

export function saveDocumentCategory(
  values: DocumentCategoryFormValues,
  editing: DocumentCategory | null,
): Promise<DocumentCategory> {
  const payload = {
    name: values.name,
    active: values.active,
    description: values.description.trim() || undefined,
  };
  return editing
    ? apiFetch<DocumentCategory>(`/document-categories/${editing.id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      })
    : apiFetch<DocumentCategory>("/document-categories", {
        method: "POST",
        body: JSON.stringify(payload),
      });
}

export function deleteDocumentCategory(id: number): Promise<void> {
  return apiFetch<void>(`/document-categories/${id}`, { method: "DELETE" });
}

export function listDocuments(
  filters: DocumentListFilters = {},
): Promise<DocumentRecord[]> {
  return apiFetch<DocumentRecord[]>(`/documents${filtersQuery(filters)}`);
}

export function getDocument(id: number): Promise<DocumentRecord> {
  return apiFetch<DocumentRecord>(`/documents/${id}`);
}

export function patchDocumentPublicationFields(
  id: number,
  patch: {
    visibility?: DocumentVisibility;
    documentCode?: string;
    title?: string;
  },
): Promise<DocumentRecord> {
  const body: Record<string, string> = {};
  if (patch.visibility) body.visibility = patch.visibility;
  if (patch.documentCode?.trim()) body.documentCode = patch.documentCode.trim();
  if (patch.title?.trim()) body.title = patch.title.trim();
  return apiFetch<DocumentRecord>(`/documents/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

export function listDocumentRecipients(
  id: number,
): Promise<DocumentRecipientsResponse> {
  return apiFetch<DocumentRecipientsResponse>(`/documents/${id}/recipients`);
}

export function confirmDocumentAwareness(
  id: number,
): Promise<DocumentRecord> {
  return apiFetch<DocumentRecord>(`/documents/${id}/awareness`, {
    method: "POST",
    body: JSON.stringify({}),
  });
}

export function declineDocumentAwareness(
  id: number,
  justification: string,
): Promise<DocumentRecord> {
  return apiFetch<DocumentRecord>(`/documents/${id}/awareness-decline`, {
    method: "POST",
    body: JSON.stringify({ justification }),
  });
}

export function ignoreDocumentRecipientAwareness(
  documentId: number,
  userId: number,
  justification: string,
): Promise<DocumentRecipientsResponse> {
  return apiFetch<DocumentRecipientsResponse>(
    `/documents/${documentId}/recipients/${userId}/ignore-awareness`,
    {
      method: "POST",
      body: JSON.stringify({ justification }),
    },
  );
}

export type ResendDocumentRecipientNotificationPayload = {
  awarenessDeadline?: string;
};

export function resendDocumentRecipientNotification(
  documentId: number,
  userId: number,
  payload: ResendDocumentRecipientNotificationPayload = {},
): Promise<DocumentRecipientsResponse> {
  return apiFetch<DocumentRecipientsResponse>(
    `/documents/${documentId}/recipients/${userId}/resend-notification`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export function confirmDocumentAttendance(
  id: number,
): Promise<DocumentRecord> {
  return apiFetch<DocumentRecord>(`/documents/${id}/attendance`, {
    method: "POST",
    body: JSON.stringify({}),
  });
}

export function publishDocument(
  id: number,
  payload: DocumentPublishPayload,
): Promise<DocumentRecord> {
  return apiFetch<DocumentRecord>(`/documents/${id}/publish`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function notifyDocument(
  id: number,
  payload: Omit<DocumentPublishPayload, "sendNotification">,
): Promise<DocumentRecord> {
  return apiFetch<DocumentRecord>(`/documents/${id}/notify`, {
    method: "POST",
    body: JSON.stringify({ ...payload, sendNotification: true }),
  });
}

export type DocumentAudienceRequest = DocumentPublishPayload["audience"];

export function previewDocumentAudience(
  audience: DocumentAudienceRequest,
): Promise<{ recipientCount: number }> {
  return apiFetch<{ recipientCount: number }>("/documents/audience-preview", {
    method: "POST",
    body: JSON.stringify({ audience }),
  });
}

export function updateDocumentDraftPublication(
  id: number,
  payload: DocumentPublishPayload,
): Promise<DocumentRecord> {
  return apiFetch<DocumentRecord>(`/documents/${id}`, {
    method: "PUT",
    body: JSON.stringify({
      notificationTitle: payload.notificationTitle,
      notificationBody: payload.notificationBody,
      requiresAwareness: payload.requiresAwareness,
      requiresAttendance: payload.requiresAttendance,
      awarenessDeadline: payload.awarenessDeadline,
      sendNotification: false,
      audience: payload.audience,
    }),
  });
}

export function saveDocument(
  values: DocumentFormValues,
  editing: DocumentRecord | null,
  options?: { internalAgendaItemId?: number | null },
): Promise<DocumentRecord> {
  const payload: Record<string, unknown> = {
    title: values.title,
    categoryId: Number(values.categoryId),
    description: values.description.trim() || undefined,
    notes: values.notes.trim() || undefined,
  };
  if (options && "internalAgendaItemId" in options) {
    payload.internalAgendaItemId = options.internalAgendaItemId ?? null;
  }
  return editing
    ? apiFetch<DocumentRecord>(`/documents/${editing.id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      })
    : apiFetch<DocumentRecord>("/documents", {
        method: "POST",
        body: JSON.stringify(payload),
      });
}

export function deleteDocument(id: number): Promise<void> {
  return apiFetch<void>(`/documents/${id}`, { method: "DELETE" });
}

export async function uploadDocument(
  file: File,
  categoryId: number,
  meta?: Partial<Pick<DocumentFormValues, "title" | "description" | "notes">> & {
    internalAgendaItemId?: number;
  },
): Promise<DocumentRecord> {
  const headers = apiAuthHeaders();
  headers.delete("Content-Type");
  const body = new FormData();
  body.append("file", file);
  body.append("categoryId", String(categoryId));
  if (meta?.title?.trim()) body.append("title", meta.title.trim());
  if (meta?.description?.trim()) body.append("description", meta.description.trim());
  if (meta?.notes?.trim()) body.append("notes", meta.notes.trim());
  if (meta?.internalAgendaItemId) {
    body.append("internalAgendaItemId", String(meta.internalAgendaItemId));
  }
  let response: Response;
  try {
    response = await fetch(`${getApiUrl()}/documents/upload`, {
      method: "POST",
      headers,
      body,
    });
  } catch (caught) {
    throw new ApiError(failureMessage(caught, "Falha de conexão com a API."), 0);
  }
  if (!response.ok) {
    const text = await response.text();
    throw new ApiError(failureMessage(undefined, text), response.status);
  }
  return (await response.json()) as DocumentRecord;
}

export type DocumentBatchUploadEntry = {
  file: File;
  title: string;
};

export async function uploadDocumentsBatch(
  entries: DocumentBatchUploadEntry[],
  categoryId: number,
  meta?: Pick<DocumentFormValues, "description" | "notes"> & {
    internalAgendaItemId?: number;
  },
): Promise<DocumentRecord[]> {
  const headers = apiAuthHeaders();
  headers.delete("Content-Type");
  const body = new FormData();
  for (const entry of entries) {
    body.append("files", entry.file);
    body.append("titles", entry.title);
  }
  body.append("categoryId", String(categoryId));
  if (meta?.description?.trim()) {
    body.append("description", meta.description.trim());
  }
  if (meta?.notes?.trim()) {
    body.append("notes", meta.notes.trim());
  }
  if (meta?.internalAgendaItemId) {
    body.append("internalAgendaItemId", String(meta.internalAgendaItemId));
  }
  let response: Response;
  try {
    response = await fetch(`${getApiUrl()}/documents/upload-batch`, {
      method: "POST",
      headers,
      body,
    });
  } catch (caught) {
    throw new ApiError(failureMessage(caught, "Falha de conexão com a API."), 0);
  }
  if (!response.ok) {
    const text = await response.text();
    throw new ApiError(failureMessage(undefined, text), response.status);
  }
  return (await response.json()) as DocumentRecord[];
}

export type DocumentFromTemplatePayload = {
  templateId?: number;
  templateVersionId?: number;
  title: string;
  categoryId?: number;
  documentCode?: string;
  visibility?: DocumentVisibility;
  description?: string;
  notes?: string;
  referenceYear?: number;
  effectiveFrom?: string;
  effectiveUntil?: string;
  internalAgendaItemId?: number;
  bodyHtml?: string;
  formValues?: Record<string, unknown>;
  context?: Record<string, unknown>;
};

export function createDocumentFromTemplate(
  payload: DocumentFromTemplatePayload,
): Promise<DocumentRecord> {
  return apiFetch<DocumentRecord>("/documents/from-template", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export type DocumentGenerationContext = {
  documentId: number;
  templateId: number;
  templateVersionId?: number | null;
  title: string;
  categoryId: number;
  visibility: DocumentVisibility;
  documentCode?: string | null;
  referenceYear?: number | null;
  bodyHtml?: string | null;
  /** Corpo já interpolado; na regeneração não reaplica variáveis do template. */
  bodyHtmlIsFinal?: boolean;
  formValues?: Record<string, unknown> | null;
};

export function getDocumentGenerationContext(
  documentId: number,
): Promise<DocumentGenerationContext> {
  return apiFetch<DocumentGenerationContext>(
    `/documents/${documentId}/generation-context`,
  );
}

export type RegenerateDocumentFromTemplatePayload = Omit<
  DocumentFromTemplatePayload,
  "templateId"
> & {
  bump?: "major" | "minor" | "patch";
  changeReason?: string;
};

export function regenerateDocumentFromTemplate(
  documentId: number,
  payload: RegenerateDocumentFromTemplatePayload,
): Promise<DocumentRecord> {
  return apiFetch<DocumentRecord>(
    `/documents/${documentId}/regenerate-from-template`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export function listDocumentVersions(
  documentId: number,
): Promise<DocumentVersionRecord[]> {
  return apiFetch<DocumentVersionRecord[]>(`/documents/${documentId}/versions`);
}

export function listPublicTransparencyDocuments(filters?: {
  referenceYear?: number;
  categorySlug?: string;
}): Promise<PublicTransparencyDocument[]> {
  const params = new URLSearchParams();
  if (filters?.referenceYear) {
    params.set("referenceYear", String(filters.referenceYear));
  }
  if (filters?.categorySlug?.trim()) {
    params.set("categorySlug", filters.categorySlug.trim());
  }
  const query = params.toString();
  return apiFetch<PublicTransparencyDocument[]>(
    `/public/transparency/documents${query ? `?${query}` : ""}`,
  );
}

export function listPublicLegalDocuments(
  code: string,
): Promise<PublicTransparencyDocument[]> {
  return apiFetch<PublicTransparencyDocument[]>(
    `/public/legal/${encodeURIComponent(code)}`,
  );
}

export async function replaceDocumentFile(
  id: number,
  file: File,
): Promise<DocumentRecord> {
  const headers = apiAuthHeaders();
  headers.delete("Content-Type");
  const body = new FormData();
  body.append("file", file);
  let response: Response;
  try {
    response = await fetch(`${getApiUrl()}/documents/${id}/file`, {
      method: "POST",
      headers,
      body,
    });
  } catch (caught) {
    throw new ApiError(failureMessage(caught, "Falha de conexão com a API."), 0);
  }
  if (!response.ok) {
    const text = await response.text();
    throw new ApiError(failureMessage(undefined, text), response.status);
  }
  return (await response.json()) as DocumentRecord;
}