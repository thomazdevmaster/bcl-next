import { getApiUrl } from "@/config/environment";
import { apiAuthHeaders, apiFetch, ApiError } from "@/lib/api";
import { failureMessage } from "@/lib/userMessages";

import type {
  EnrollmentCompleteResult,
  EnrollmentDetail,
  EnrollmentDraftPayload,
  EnrollmentGeneratedDocument,
  EnrollmentPreviewResult,
  EnrollmentRequiredDocument,
  EnrollmentSummary,
} from "./types";

export type EnrollmentSaveBody = {
  currentStep?: string;
  personId?: number;
  associateId?: number;
  payload: EnrollmentDraftPayload;
};

export function listEnrollments(status?: string): Promise<EnrollmentSummary[]> {
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  return apiFetch<EnrollmentSummary[]>(`/enrollments${query}`);
}

export function getEnrollment(id: number): Promise<EnrollmentDetail> {
  return apiFetch<EnrollmentDetail>(`/enrollments/${id}`);
}

export function createEnrollment(
  body: EnrollmentSaveBody,
): Promise<EnrollmentDetail> {
  return apiFetch<EnrollmentDetail>("/enrollments", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function updateEnrollment(
  id: number,
  body: EnrollmentSaveBody,
): Promise<EnrollmentDetail> {
  return apiFetch<EnrollmentDetail>(`/enrollments/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

export function deleteEnrollment(id: number): Promise<void> {
  return apiFetch<void>(`/enrollments/${id}`, { method: "DELETE" });
}

export function listEnrollmentRequiredDocuments(): Promise<
  EnrollmentRequiredDocument[]
> {
  return apiFetch<EnrollmentRequiredDocument[]>(
    "/enrollments/required-documents",
  );
}

export function createEnrollmentRequiredDocument(
  body: Partial<EnrollmentRequiredDocument>,
): Promise<EnrollmentRequiredDocument> {
  return apiFetch<EnrollmentRequiredDocument>("/enrollments/required-documents", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function updateEnrollmentRequiredDocument(
  id: number,
  body: Partial<EnrollmentRequiredDocument>,
): Promise<EnrollmentRequiredDocument> {
  return apiFetch<EnrollmentRequiredDocument>(
    `/enrollments/required-documents/${id}`,
    { method: "PUT", body: JSON.stringify(body) },
  );
}

export function deleteEnrollmentRequiredDocument(id: number): Promise<void> {
  return apiFetch<void>(`/enrollments/required-documents/${id}`, {
    method: "DELETE",
  });
}

export function previewEnrollmentDocument(
  id: number,
  body: { requiredDocumentId: number; bodyHtml?: string },
): Promise<EnrollmentPreviewResult> {
  return apiFetch<EnrollmentPreviewResult>(
    `/enrollments/${id}/preview-document`,
    { method: "POST", body: JSON.stringify(body) },
  );
}

export function generateEnrollmentDocument(
  id: number,
  body: { requiredDocumentId: number; bodyHtml?: string },
): Promise<EnrollmentGeneratedDocument> {
  return apiFetch<EnrollmentGeneratedDocument>(
    `/enrollments/${id}/generate-document`,
    { method: "POST", body: JSON.stringify(body) },
  );
}

export function regenerateEnrollmentDocument(
  id: number,
  body: { requiredDocumentId: number; bodyHtml?: string },
): Promise<EnrollmentGeneratedDocument> {
  return apiFetch<EnrollmentGeneratedDocument>(
    `/enrollments/${id}/regenerate-document`,
    { method: "POST", body: JSON.stringify(body) },
  );
}

export async function uploadSignedEnrollmentDocument(
  id: number,
  requiredDocumentId: number,
  file: File,
): Promise<EnrollmentGeneratedDocument> {
  const headers = apiAuthHeaders();
  headers.delete("Content-Type");
  const body = new FormData();
  body.append("file", file);
  let response: Response;
  try {
    response = await fetch(
      `${getApiUrl()}/enrollments/${id}/documents/${requiredDocumentId}/signed`,
      { method: "POST", headers, body },
    );
  } catch (caught) {
    throw new ApiError(failureMessage(caught, "Falha de conexão com a API."), 0);
  }
  if (!response.ok) {
    const text = await response.text();
    throw new ApiError(failureMessage(undefined, text), response.status);
  }
  return (await response.json()) as EnrollmentGeneratedDocument;
}

async function enrollmentBinary(
  path: string,
  requiredDocumentIds: number[],
): Promise<Blob> {
  let response: Response;
  try {
    response = await fetch(`${getApiUrl()}${path}`, {
      method: "POST",
      headers: apiAuthHeaders(),
      body: JSON.stringify({ requiredDocumentIds }),
    });
  } catch (caught) {
    throw new ApiError(failureMessage(caught, "Falha de conexão com a API."), 0);
  }
  if (!response.ok) {
    const text = await response.text();
    throw new ApiError(failureMessage(undefined, text), response.status);
  }
  return response.blob();
}

export function downloadEnrollmentDocumentsZip(
  id: number,
  requiredDocumentIds: number[],
): Promise<Blob> {
  return enrollmentBinary(`/enrollments/${id}/documents/zip`, requiredDocumentIds);
}

export function printEnrollmentDocuments(
  id: number,
  requiredDocumentIds: number[],
): Promise<Blob> {
  return enrollmentBinary(`/enrollments/${id}/documents/print`, requiredDocumentIds);
}

export function completeEnrollment(id: number): Promise<EnrollmentCompleteResult> {
  return apiFetch<EnrollmentCompleteResult>(`/enrollments/${id}/complete`, {
    method: "POST",
  });
}

export function renewEnrollment(id: number): Promise<EnrollmentDetail> {
  return apiFetch<EnrollmentDetail>(`/enrollments/${id}/renew`, {
    method: "POST",
  });
}
