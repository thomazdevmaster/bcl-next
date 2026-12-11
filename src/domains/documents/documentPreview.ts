/** Altura fixa da prévia no modal — evita colapso do iframe PDF no flex do diálogo. */
export const DOCUMENT_PREVIEW_FRAME_CLASS =
  "h-[min(60dvh,36rem)] min-h-[45dvh] w-full shrink-0 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--background)]";

export function documentPdfPreviewSrc(objectUrl: string): string {
  return `${objectUrl}#view=FitH&toolbar=1`;
}

/** Iframes com blob PDF costumam falhar em Chrome/Android e iOS — usar abertura dedicada. */
export function supportsEmbeddedPdfPreview(): boolean {
  if (typeof window === "undefined") return true;
  if (window.matchMedia("(max-width: 640px)").matches) return false;
  if (window.matchMedia("(pointer: coarse)").matches) return false;
  return true;
}