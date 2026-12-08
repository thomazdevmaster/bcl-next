const STORAGE_KEY = "bcl.documentReturnTo";

/** Guarda a rota atual antes de abrir `/documentos/:id` por link interno. */
export function rememberDocumentReturnPath(): void {
  if (typeof window === "undefined") return;
  const path = `${window.location.pathname}${window.location.search}`;
  if (path.startsWith("/documentos/")) return;
  sessionStorage.setItem(STORAGE_KEY, path);
}

/** Lê e remove o destino salvo; ignora loops em `/documentos`. */
export function consumeDocumentReturnPath(fallbackHref: string): string {
  if (typeof window === "undefined") return fallbackHref;
  const stored = sessionStorage.getItem(STORAGE_KEY)?.trim();
  sessionStorage.removeItem(STORAGE_KEY);
  if (
    stored &&
    stored.startsWith("/") &&
    !stored.startsWith("/documentos/")
  ) {
    return stored;
  }
  return fallbackHref;
}