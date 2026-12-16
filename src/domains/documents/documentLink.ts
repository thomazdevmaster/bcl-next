const DOMAIN_HREF =
  /^(?:www\.)?[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+(?:[/:?#].*)?$/i;

/** Normaliza o endereço do link: `google.com` vira `https://google.com`. */
export function normalizeDocumentHref(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;
  if (/[\s"'<>]/.test(value)) return null;

  const lower = value.toLowerCase();
  if (
    lower.startsWith("javascript:") ||
    lower.startsWith("data:") ||
    lower.startsWith("vbscript:")
  ) {
    return null;
  }

  if (value.startsWith("//")) {
    return null;
  }

  if (
    value.startsWith("/") ||
    lower.startsWith("mailto:") ||
    lower.startsWith("http://") ||
    lower.startsWith("https://")
  ) {
    return value;
  }

  if (DOMAIN_HREF.test(value)) {
    return `https://${value}`;
  }

  return null;
}
