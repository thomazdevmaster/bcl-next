/** Altura fixa da prévia no modal — evita colapso do iframe PDF no flex do diálogo. */
export const DOCUMENT_PREVIEW_FRAME_CLASS =
  "h-[min(60dvh,36rem)] min-h-[45dvh] w-full shrink-0 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--background)]";

export function documentPdfPreviewSrc(objectUrl: string): string {
  if (typeof window !== "undefined" && supportsEmbeddedPdfPreview()) {
    return `${objectUrl}#zoom=100&toolbar=1`;
  }
  return `${objectUrl}#view=FitH&toolbar=1`;
}

/** Garante que links da prévia HTML abram em nova guia. */
export function withDocumentLinksOpeningInNewTab(html: string): string {
  const withBase = /<head\b[^>]*>/i.test(html)
    ? html.replace(
        /<head\b[^>]*>/i,
        (open) => `${open}<base target="_blank" />`,
      )
    : html;
  return withBase.replace(/<a\b([^>]*)>/gi, (_match, attrs: string) => {
    const withoutTarget = attrs.replace(
      /\s+target\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi,
      "",
    );
    const withoutRel = withoutTarget.replace(
      /\s+rel\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi,
      "",
    );
    return `<a${withoutRel} target="_blank" rel="noopener noreferrer">`;
  });
}

/** Iframes com blob PDF costumam falhar em Chrome/Android e iOS — usar abertura dedicada. */
export function supportsEmbeddedPdfPreview(): boolean {
  if (typeof window === "undefined") return true;
  if (window.matchMedia("(max-width: 640px)").matches) return false;
  if (window.matchMedia("(pointer: coarse)").matches) return false;
  return true;
}