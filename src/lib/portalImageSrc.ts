import {
  SHARE_FILES_PREFIX,
  resolveShareImageUrl,
} from "@/lib/shareMetadata";

/**
 * Capa/brasão no portal: arquivos da API passam por `/share-files/` no mesmo host,
 * para o `next/image` não chamar `localhost:8080` direto no servidor.
 */
export function portalImageSrc(imageUrl: string): string {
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

export function isShareFilesImagePath(src: string): boolean {
  return src.startsWith(`${SHARE_FILES_PREFIX}/`);
}