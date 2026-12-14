/** Worker same-origin (copiado de pdfjs-dist no build/deploy). */
export const DOCUMENT_PDF_WORKER_SRC = "/vendor/pdfjs/pdf.worker.min.mjs";

export async function loadPdfJs() {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = DOCUMENT_PDF_WORKER_SRC;
  return pdfjs;
}