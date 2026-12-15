import { getApiUrl } from "@/config/environment";
import { ApiError, apiAuthHeaders, apiFetch } from "@/lib/api";
import { failureMessage } from "@/lib/userMessages";

import type {
  DocumentFooterConfig,
  DocumentPageSettings,
  DocumentTemplate,
  DocumentTemplateFragment,
  DocumentTemplateFragmentKind,
  DocumentTemplateVersion,
} from "./types";

export type DocumentTemplateListFilters = {
  categoryId?: number | null;
  activeOnly?: boolean;
};

function filtersQuery(filters: DocumentTemplateListFilters): string {
  const params = new URLSearchParams();
  if (filters.categoryId) {
    params.set("categoryId", String(filters.categoryId));
  }
  if (filters.activeOnly) {
    params.set("activeOnly", "true");
  }
  const query = params.toString();
  return query ? `?${query}` : "";
}

export function listDocumentTemplates(
  filters: DocumentTemplateListFilters = {},
): Promise<DocumentTemplate[]> {
  return apiFetch<DocumentTemplate[]>(
    `/document-templates${filtersQuery(filters)}`,
  );
}

export function getDocumentTemplate(id: number): Promise<DocumentTemplate> {
  return apiFetch<DocumentTemplate>(`/document-templates/${id}`);
}

export type DocumentTemplatePayload = {
  name: string;
  categoryId: number;
  code?: string;
  slug?: string;
  description?: string;
  active?: boolean;
  hasForm?: boolean;
  bodyHtml?: string;
  headerHtml?: string;
  footerHtml?: string;
  headerFragmentId?: number | null;
  footerFragmentId?: number | null;
  pageSettings?: DocumentPageSettings;
  variablesSchema?: unknown;
  formSchema?: unknown;
};

export function createDocumentTemplate(
  payload: DocumentTemplatePayload,
): Promise<DocumentTemplate> {
  return apiFetch<DocumentTemplate>("/document-templates", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateDocumentTemplate(
  id: number,
  payload: Partial<DocumentTemplatePayload>,
): Promise<DocumentTemplate> {
  return apiFetch<DocumentTemplate>(`/document-templates/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteDocumentTemplate(id: number): Promise<void> {
  return apiFetch<void>(`/document-templates/${id}`, { method: "DELETE" });
}

export type DocumentTemplateVersionPayload = {
  bump?: "major" | "minor" | "patch";
  bodyHtml: string;
  headerHtml?: string;
  footerHtml?: string;
  headerFragmentId?: number | null;
  footerFragmentId?: number | null;
  pageSettings?: DocumentPageSettings;
  variablesSchema?: unknown;
  formSchema?: unknown;
  changeSummary?: string;
};

export function createDocumentTemplateVersion(
  templateId: number,
  payload: DocumentTemplateVersionPayload,
): Promise<DocumentTemplate> {
  return apiFetch<DocumentTemplate>(`/document-templates/${templateId}/versions`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function publishDocumentTemplateVersion(
  templateId: number,
  versionId: number,
): Promise<DocumentTemplate> {
  return apiFetch<DocumentTemplate>(
    `/document-templates/${templateId}/versions/${versionId}/publish`,
    { method: "POST", body: JSON.stringify({}) },
  );
}

export function previewDocumentTemplateVersion(
  templateId: number,
  versionId: number,
  context?: Record<string, unknown>,
): Promise<{ html?: string; pdfBase64?: string }> {
  return apiFetch<{ html?: string; pdfBase64?: string }>(
    `/document-templates/${templateId}/versions/${versionId}/preview`,
    {
      method: "POST",
      body: JSON.stringify(context ? { context } : {}),
    },
  );
}

export type DocumentTemplateDraftPreviewPayload = {
  bodyHtml: string;
  headerFragmentId?: number | null;
  footerFragmentId?: number | null;
  headerHtml?: string;
  footerHtml?: string;
  pageSettings?: DocumentPageSettings;
  formValues?: Record<string, unknown>;
  title?: string;
  asPdf?: boolean;
};

export function previewDocumentTemplateDraft(
  payload: DocumentTemplateDraftPreviewPayload,
): Promise<{ html?: string; pdfBase64?: string; versionCode?: string }> {
  return apiFetch<{ html?: string; pdfBase64?: string; versionCode?: string }>(
    "/document-templates/preview-draft",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export type DocumentTemplateFragmentPayload = {
  kind: DocumentTemplateFragmentKind;
  title: string;
  html: string;
  config?: DocumentFooterConfig & Record<string, unknown>;
  active?: boolean;
};

export function listDocumentTemplateFragments(
  filters: { kind?: DocumentTemplateFragmentKind; activeOnly?: boolean } = {},
): Promise<DocumentTemplateFragment[]> {
  const params = new URLSearchParams();
  if (filters.kind) params.set("kind", filters.kind);
  if (filters.activeOnly) params.set("activeOnly", "true");
  const query = params.toString();
  return apiFetch<DocumentTemplateFragment[]>(
    `/document-template-fragments${query ? `?${query}` : ""}`,
  );
}

export function getDocumentTemplateFragment(
  id: number,
): Promise<DocumentTemplateFragment> {
  return apiFetch<DocumentTemplateFragment>(
    `/document-template-fragments/${id}`,
  );
}

export function createDocumentTemplateFragment(
  payload: DocumentTemplateFragmentPayload,
): Promise<DocumentTemplateFragment> {
  return apiFetch<DocumentTemplateFragment>("/document-template-fragments", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateDocumentTemplateFragment(
  id: number,
  payload: Partial<DocumentTemplateFragmentPayload>,
): Promise<DocumentTemplateFragment> {
  return apiFetch<DocumentTemplateFragment>(
    `/document-template-fragments/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    },
  );
}

export function deleteDocumentTemplateFragment(id: number): Promise<void> {
  return apiFetch<void>(`/document-template-fragments/${id}`, {
    method: "DELETE",
  });
}

export function publishedTemplateVersion(
  template: DocumentTemplate,
): DocumentTemplateVersion | null {
  const versions = template.versions ?? [];
  if (template.latestPublishedVersionId != null) {
    const match = versions.find(
      (item) => item.id === template.latestPublishedVersionId,
    );
    if (match) return match;
    return {
      id: template.latestPublishedVersionId,
      templateId: template.id,
      major: 1,
      minor: 0,
      patch: 0,
      versionCode: template.latestPublishedVersionCode ?? "",
      status: "published",
      bodyHtml: "",
      createdAt: template.updatedAt,
      updatedAt: template.updatedAt,
    };
  }
  return versions.find((item) => item.status === "published") ?? null;
}

export async function fetchDocumentVersionFile(
  documentId: number,
  versionId: number,
): Promise<Blob> {
  const headers = apiAuthHeaders();
  let response: Response;
  try {
    response = await fetch(
      `${getApiUrl()}/documents/${documentId}/versions/${versionId}/file`,
      { headers },
    );
  } catch (caught) {
    throw new ApiError(failureMessage(caught, "Falha de conexão com a API."), 0);
  }
  if (!response.ok) {
    const text = await response.text();
    throw new ApiError(failureMessage(undefined, text), response.status);
  }
  return response.blob();
}