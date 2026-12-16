import { getApiUrl } from "@/config/environment";
import { apiAuthHeaders } from "@/lib/api";
import { failureMessage } from "@/lib/userMessages";

export function enrollmentDownloadFilename(
  name: string,
  contentType?: string,
  filename?: string,
): string {
  if (filename?.trim()) return filename.trim();
  const base = name.trim() || "documento";
  if (contentType === "image/jpeg") return `${base}.jpg`;
  if (contentType === "image/png") return `${base}.png`;
  if (contentType === "application/zip") return `${base}.zip`;
  return base.endsWith(".pdf") || base.endsWith(".zip") ? base : `${base}.pdf`;
}

export async function fetchEnrollmentBlob(fileUrl: string): Promise<Blob> {
  const response = await fetch(`${getApiUrl()}${fileUrl}`, {
    headers: apiAuthHeaders(new Headers()),
  });
  if (!response.ok) {
    throw new Error(failureMessage(undefined, "Não foi possível baixar o documento."));
  }
  return response.blob();
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const href = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = href;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(href);
}

export async function downloadEnrollmentFile(
  fileUrl: string,
  filename: string,
  contentType?: string,
): Promise<void> {
  const blob = await fetchEnrollmentBlob(fileUrl);
  triggerBlobDownload(
    blob,
    enrollmentDownloadFilename(filename, contentType || blob.type, filename),
  );
}

export function printPdfBlob(blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const iframe = document.createElement("iframe");
  iframe.setAttribute("aria-hidden", "true");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.src = url;
  iframe.onload = () => {
    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();
    window.setTimeout(() => {
      URL.revokeObjectURL(url);
      iframe.remove();
    }, 60_000);
  };
  document.body.appendChild(iframe);
}
