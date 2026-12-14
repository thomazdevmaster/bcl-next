const STORAGE_KEY = "bcl.documentReturnTo";

/** Guarda a rota atual antes de abrir `/documentos/:id` por link interno. */
export function rememberDocumentReturnPath(): void {
  if (typeof window === "undefined") return;
  const path = `${window.location.pathname}${window.location.search}`;
  if (path.startsWith("/documentos/")) return;
  sessionStorage.setItem(STORAGE_KEY, path);
}

function normalizeStoredReturnPath(
  stored: string | null | undefined,
): string | null {
  const trimmed = stored?.trim();
  if (
    trimmed &&
    trimmed.startsWith("/") &&
    !trimmed.startsWith("/documentos/")
  ) {
    return trimmed;
  }
  return null;
}

/** Lê o destino salvo sem remover (para montar o host da modal). */
export function peekDocumentReturnPath(): string | null {
  if (typeof window === "undefined") return null;
  return normalizeStoredReturnPath(sessionStorage.getItem(STORAGE_KEY));
}

/** Lê e remove o destino salvo; ignora loops em `/documentos`. */
export function takeDocumentReturnPath(): string | null {
  if (typeof window === "undefined") return null;
  const stored = normalizeStoredReturnPath(
    sessionStorage.getItem(STORAGE_KEY),
  );
  sessionStorage.removeItem(STORAGE_KEY);
  return stored;
}

/** Lê e remove o destino salvo; ignora loops em `/documentos`. */
export function consumeDocumentReturnPath(fallbackHref: string): string {
  return takeDocumentReturnPath() ?? fallbackHref;
}