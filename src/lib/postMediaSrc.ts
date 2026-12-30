import { portalImageSrc } from "@/lib/portalImageSrc";
import { resolveShareImageUrl } from "@/lib/shareMetadata";

/** URLs de upload da API (`/files/` ou `http://localhost:8089/files/`) para o proxy do portal. */
export function postMediaSrc(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return trimmed;
  return portalImageSrc(resolveShareImageUrl(trimmed), 0);
}