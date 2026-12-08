import { getApiUrl } from "@/config/environment";
import { ApiError, apiAuthHeaders } from "@/lib/api";
import { failureMessage } from "@/lib/userMessages";

import type { DocumentRecord } from "./types";

export type DocumentFileKind = "pdf" | "image" | "other";

export function documentFileKind(
  filename: string | null | undefined,
  contentType?: string | null,
): DocumentFileKind {
  const type = (contentType ?? "").toLowerCase();
  if (type === "application/pdf" || filename?.toLowerCase().endsWith(".pdf")) {
    return "pdf";
  }
  if (
    type.startsWith("image/") ||
    /\.(jpe?g|png|webp)$/i.test(filename ?? "")
  ) {
    return "image";
  }
  return "other";
}

export async function fetchDocumentFile(record: DocumentRecord): Promise<{
  blob: Blob;
  filename: string;
  contentType: string;
  kind: DocumentFileKind;
}> {
  if (!record.fileUrl) {
    throw new ApiError("Este documento não tem arquivo anexado.", 404);
  }
  let response: Response;
  try {
    response = await fetch(`${getApiUrl()}${record.fileUrl}`, {
      headers: apiAuthHeaders(new Headers()),
    });
  } catch (caught) {
    throw new ApiError(failureMessage(caught, "Falha de conexão com a API."), 0);
  }
  if (!response.ok) {
    const text = await response.text();
    throw new ApiError(failureMessage(undefined, text), response.status);
  }
  const blob = await response.blob();
  const contentType =
    response.headers.get("Content-Type")?.split(";")[0]?.trim() ||
    blob.type ||
    "application/octet-stream";
  const filename = record.originalFilename?.trim() || `documento-${record.id}`;
  const kind = documentFileKind(filename, contentType);
  return { blob, filename, contentType, kind };
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = "noopener";
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}