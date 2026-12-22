import { getApiUrl } from "@/config/environment";
import {
  documentFileKind,
  type DocumentFileKind,
} from "@/domains/documents/documentFile";
import { ApiError } from "@/lib/api";
import { failureMessage } from "@/lib/userMessages";

import type { PublicLegalAcceptancePolicy } from "./types";
import type { PublicTransparencyDocument } from "@/domains/documents/types";

export type LegalPolicyDocumentPreview = {
  title: string;
  filename: string;
  contentType: string;
  kind: DocumentFileKind;
  blob: Blob;
};

async function fetchPublicLegalMeta(
  code: string,
): Promise<PublicTransparencyDocument> {
  let response: Response;
  try {
    response = await fetch(
      `${getApiUrl()}/public/legal/${encodeURIComponent(code)}`,
    );
  } catch (caught) {
    throw new ApiError(failureMessage(caught, "Falha de conexão com a API."), 0);
  }
  if (!response.ok) {
    throw new ApiError("Documento legal ainda não está publicado.", response.status);
  }
  const rows = (await response.json()) as PublicTransparencyDocument[];
  const doc = rows[0];
  if (!doc?.fileUrl) {
    throw new ApiError("Documento legal ainda não está publicado.", 404);
  }
  return doc;
}

async function fetchBlobFromUrl(
  fileUrl: string,
  filename: string,
): Promise<Omit<LegalPolicyDocumentPreview, "title">> {
  let response: Response;
  try {
    response = await fetch(`${getApiUrl()}${fileUrl}`);
  } catch (caught) {
    throw new ApiError(failureMessage(caught, "Falha de conexão com a API."), 0);
  }
  if (!response.ok) {
    throw new ApiError("Não foi possível carregar o arquivo do documento.", response.status);
  }
  const blob = await response.blob();
  const contentType =
    response.headers.get("Content-Type")?.split(";")[0]?.trim() ||
    blob.type ||
    "application/octet-stream";
  const kind = documentFileKind(filename, contentType);
  return { filename, contentType, kind, blob };
}

/** Pré-visualização para aceite legal — sempre via rotas públicas (sem gestão de documentos). */
export async function loadLegalPolicyDocumentPreview(
  policy: Pick<PublicLegalAcceptancePolicy, "code" | "title" | "documentId">,
): Promise<LegalPolicyDocumentPreview> {
  const meta = await fetchPublicLegalMeta(policy.code);
  const file = await fetchBlobFromUrl(
    meta.fileUrl,
    meta.title?.trim() ? `${meta.title}.pdf` : `${policy.code}.pdf`,
  );
  return { ...file, title: policy.title || meta.title };
}