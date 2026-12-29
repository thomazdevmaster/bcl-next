import {
  SHARE_FILES_PREFIX,
  resolveShareImageUrl,
} from "@/lib/shareMetadata";

/**
 * Capa/brasão no portal: arquivos da API passam por `/share-files/` no mesmo host,
 * para o `next/image` não chamar `localhost:8080` direto no servidor.
 */
function normalizePortalImagePath(imageUrl: string): string {
  const trimmed = imageUrl.trim();
  if (!trimmed) return trimmed;
  if (trimmed.startsWith("/imgs/") || trimmed.startsWith("/assets/")) {
    return trimmed;
  }
  if (trimmed.startsWith(`${SHARE_FILES_PREFIX}/`)) {
    return trimmed;
  }
  if (trimmed.startsWith("/files/")) {
    const key = trimmed.slice("/files/".length).replace(/^\//, "");
    return key ? `${SHARE_FILES_PREFIX}/${key}` : trimmed;
  }
  return resolveShareImageUrl(trimmed);
}

function appendBrandingRevision(pathOrUrl: string, cacheRevision: number): string {
  if (cacheRevision <= 0 || !pathOrUrl) return pathOrUrl;
  try {
    const absolute =
      pathOrUrl.startsWith("http://") || pathOrUrl.startsWith("https://");
    const url = new URL(
      pathOrUrl,
      absolute ? undefined : "https://www.bandacarmelitana.org",
    );
    url.searchParams.delete("bcl");
    url.searchParams.delete("v");
    url.searchParams.set("bcl", String(cacheRevision));
    if (absolute) return url.toString();
    return `${url.pathname}${url.search}`;
  } catch {
    const joiner = pathOrUrl.includes("?") ? "&" : "?";
    return `${pathOrUrl}${joiner}bcl=${cacheRevision}`;
  }
}

function shouldVersionPortalImage(pathOrUrl: string): boolean {
  const path = (pathOrUrl.split("?")[0] ?? pathOrUrl).trim();
  if (path.startsWith("/imgs/") || path.startsWith("/assets/")) {
    return false;
  }
  return (
    isShareFilesImagePath(path) ||
    path.startsWith("http://") ||
    path.startsWith("https://")
  );
}

/**
 * Capa/brasão no portal: arquivos da API passam por `/share-files/` no mesmo host.
 * `cacheRevision` invalida cache só em arquivos publicados (MinIO); estáticos do Next não levam query.
 */
export function portalImageSrc(
  imageUrl: string,
  cacheRevision = 0,
): string {
  const normalized = normalizePortalImagePath(imageUrl);
  if (!shouldVersionPortalImage(normalized)) {
    return normalized.split("?")[0] ?? normalized;
  }
  return appendBrandingRevision(normalized, cacheRevision);
}

export function isShareFilesImagePath(src: string): boolean {
  const path = src.split("?")[0] ?? src;
  return path.startsWith(`${SHARE_FILES_PREFIX}/`);
}

/** Otimizador do Next falha de forma intermitente em proxy `/share-files` e URLs absolutas da API. */
export function portalImageShouldUnoptimize(src: string): boolean {
  const path = src.split("?")[0] ?? src;
  if (isShareFilesImagePath(path)) return true;
  if (path.startsWith("http://") || path.startsWith("https://")) return true;
  return false;
}