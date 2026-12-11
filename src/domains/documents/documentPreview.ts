/** Altura fixa da prévia no modal — evita colapso do iframe PDF no flex do diálogo. */
export const DOCUMENT_PREVIEW_FRAME_CLASS =
  "h-[min(60dvh,36rem)] min-h-[45dvh] w-full shrink-0 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--background)]";

export function documentPdfPreviewSrc(objectUrl: string): string {
  return `${objectUrl}#view=FitH&toolbar=1`;
}