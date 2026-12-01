/** Monta a URL pública do self-service a partir do token e da origem do site. */
export function buildAssociateUpdateLinkUrl(
  token: string,
  siteOrigin: string,
): string {
  const origin = siteOrigin.replace(/\/$/, "");
  return `${origin}/associado/atualizar/${encodeURIComponent(token)}`;
}

/**
 * Prefere a origem atual do portal quando a API devolve loopback
 * (`PUBLIC_WEB_URL` ausente → localhost).
 */
export function resolveAssociateUpdateLinkUrl(
  link: { token?: string; url?: string | null },
  siteOrigin: string,
): string | null {
  const token = link.token?.trim();
  if (token) {
    return buildAssociateUpdateLinkUrl(token, siteOrigin);
  }
  const raw = link.url?.trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1") {
      return `${siteOrigin.replace(/\/$/, "")}${parsed.pathname}${parsed.search}`;
    }
  } catch {
    /* mantém a URL da API */
  }
  return raw;
}
