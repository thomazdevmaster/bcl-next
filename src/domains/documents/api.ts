import { getApiUrl } from "@/config/environment";
import { ApiError, apiAuthHeaders, apiFetch } from "@/lib/api";
import { failureMessage } from "@/lib/userMessages";

import type { DocumentCategory } from "./types";
import type { DocumentCategoryFormValues } from "./schemas/category.schema";
import type { DocumentFormValues } from "./schemas/document.schema";
import type { DocumentRecord, DocumentStatus } from "./types";

export type DocumentListFilters = {
  categoryId?: number | null;
  status?: DocumentStatus | null;
  from?: string;
  to?: string;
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

export function saveDocument(
  values: DocumentFormValues,
  editing: DocumentRecord | null,
): Promise<DocumentRecord> {
  const payload = {
    title: values.title,
    categoryId: Number(values.categoryId),
    description: values.description.trim() || undefined,
    notes: values.notes.trim() || undefined,
  };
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
  meta?: Partial<Pick<DocumentFormValues, "title" | "description" | "notes">>,
): Promise<DocumentRecord> {
  const headers = apiAuthHeaders();
  headers.delete("Content-Type");
  const body = new FormData();
  body.append("file", file);
  body.append("categoryId", String(categoryId));
  if (meta?.title?.trim()) body.append("title", meta.title.trim());
  if (meta?.description?.trim()) body.append("description", meta.description.trim());
  if (meta?.notes?.trim()) body.append("notes", meta.notes.trim());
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
  meta?: Pick<DocumentFormValues, "description" | "notes">,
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