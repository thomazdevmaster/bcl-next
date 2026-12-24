import { getApiUrl } from "@/config/environment";
import { apiAuthHeaders, ApiError, apiFetch } from "@/lib/api";
import { failureMessage } from "@/lib/userMessages";
import type { DocumentRecord } from "@/domains/documents/types";

export type AssociatePersonDocument = DocumentRecord & {
  subjectPersonId?: number;
  categorySlug?: string;
  personalCategory?: boolean;
  linkedToEnrollment?: boolean;
};

export function listAssociatePersonDocuments(
  associateId: number,
): Promise<AssociatePersonDocument[]> {
  return apiFetch<AssociatePersonDocument[]>(
    `/associates/${associateId}/documents`,
  );
}

export async function uploadAssociatePersonDocument(
  associateId: number,
  file: File,
  title?: string,
): Promise<AssociatePersonDocument> {
  const headers = apiAuthHeaders();
  headers.delete("Content-Type");
  const body = new FormData();
  body.append("file", file);
  if (title?.trim()) body.append("title", title.trim());
  const response = await fetch(
    `${getApiUrl()}/associates/${associateId}/documents/upload`,
    { method: "POST", headers, body },
  );
  if (!response.ok) {
    const text = await response.text();
    throw new ApiError(failureMessage(undefined, text), response.status);
  }
  return (await response.json()) as AssociatePersonDocument;
}