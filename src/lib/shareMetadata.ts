import type { Metadata } from "next";

import { getSiteUrl } from "@/config/environment";

/** Capa institucional usada quando a página não tem imagem própria. */
export const DEFAULT_SHARE_IMAGE = "/imgs/sede.jpg";

/** Preview do link de self-service de associados. */
export const ASSOCIATE_UPDATE_SHARE_IMAGE = "/imgs/atualize-cadastro-og.jpg";

/** Proxy same-origin para arquivos da API (WhatsApp rejeita capa em outro host). */
export const SHARE_FILES_PREFIX = "/share-files";

export const SITE_NAME = "Banda Carmelitana Luminarense";

export const SITE_DESCRIPTION =
  "Fundada em 1894 em Luminárias (MG): agenda, história, notícias e formação musical da Banda Carmelitana Luminarense.";

/**
 * Normaliza a URL da capa para o preview social.
 * Arquivos em `/files/...` da API passam a `/share-files/...` no mesmo host do portal.
 */
export function resolveShareImageUrl(imageUrl?: string | null): string {
  const trimmed = imageUrl?.trim();
  if (!trimmed) return DEFAULT_SHARE_IMAGE;
  try {
    const parsed = new URL(trimmed, "https://www.bandacarmelitana.org");
    if (
      parsed.pathname.startsWith("/imgs/") ||
      parsed.pathname.startsWith(`${SHARE_FILES_PREFIX}/`)
    ) {
      return `${parsed.pathname}${parsed.search}`;
    }
    const filesAt = parsed.pathname.indexOf("/files/");
    if (filesAt >= 0) {
      const key = parsed.pathname.slice(filesAt + "/files/".length);
      return `${SHARE_FILES_PREFIX}/${key}${parsed.search}`;
    }
  } catch {
    /* mantém a URL original */
  }
  return trimmed;
}

/** URL absoluta no host canônico do portal (WhatsApp exige og:image absoluto). */
export function toAbsoluteShareUrl(pathOrUrl: string): string {
  try {
    return new URL(pathOrUrl, getSiteUrl()).href;
  } catch {
    return pathOrUrl;
  }
}

export function buildShareMetadata(input: {
  title: string;
  description?: string | null;
  imageUrl?: string | null;
  path?: string;
  type?: "website" | "article";
}): Metadata {
  const title = input.title.trim() || SITE_NAME;
  const description = input.description?.trim() || SITE_DESCRIPTION;
  const image = toAbsoluteShareUrl(resolveShareImageUrl(input.imageUrl));
  const pageUrl = input.path ? toAbsoluteShareUrl(input.path) : undefined;

  return {
    title,
    description,
    openGraph: {
      type: input.type ?? "website",
      locale: "pt_BR",
      siteName: SITE_NAME,
      title,
      description,
      ...(pageUrl ? { url: pageUrl } : {}),
      images: [{ url: image, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
    ...(pageUrl ? { alternates: { canonical: pageUrl } } : {}),
  };
}
