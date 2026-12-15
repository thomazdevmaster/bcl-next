import type { DocumentGlobalVariable } from "@/domains/documents/types";
import { apiFetch } from "@/lib/api";

export type DocumentGlobalVariablePayload = {
  key: string;
  value: string;
  description?: string | null;
};

export function listDocumentGlobalVariables(): Promise<
  DocumentGlobalVariable[]
> {
  return apiFetch<DocumentGlobalVariable[]>("/document-global-variables");
}

export function createDocumentGlobalVariable(
  payload: DocumentGlobalVariablePayload,
): Promise<DocumentGlobalVariable> {
  return apiFetch<DocumentGlobalVariable>("/document-global-variables", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateDocumentGlobalVariable(
  id: number,
  payload: DocumentGlobalVariablePayload,
): Promise<DocumentGlobalVariable> {
  return apiFetch<DocumentGlobalVariable>(`/document-global-variables/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteDocumentGlobalVariable(id: number): Promise<void> {
  return apiFetch<void>(`/document-global-variables/${id}`, {
    method: "DELETE",
  });
}
