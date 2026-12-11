/**
 * Caminhos relativos internos para links “voltar” (sem open redirect).
 */
export function safeAppReturnPath(
  value: string | null | undefined,
): string | null {
  if (value == null) return null;
  const trimmed = value.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return null;
  if (trimmed.includes("://")) return null;
  return trimmed;
}

export function agendaEventDetailPath(
  itemId: number,
  returnPath?: string | null,
): string {
  const base = `/agenda/${itemId}`;
  const safe = safeAppReturnPath(returnPath);
  if (!safe) return base;
  const params = new URLSearchParams();
  params.set("voltar", safe);
  return `${base}?${params.toString()}`;
}

export function agendaEventBackLink(returnPath: string | null | undefined): {
  href: string;
  label: string;
} {
  const safe = safeAppReturnPath(returnPath);
  if (!safe) {
    return { href: "/agenda", label: "Voltar à agenda" };
  }
  return {
    href: safe,
    label: safe.startsWith("/gestao") ? "Voltar à gestão" : "Voltar",
  };
}