import type { Metadata } from "next";

import { getApiUrl, getSiteUrl } from "@/config/environment";

const OG_IMAGE_WIDTH = 1200;
const OG_IMAGE_QUALITY = 75;
const OG_DESCRIPTION_MAX_LENGTH = 300;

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

function isHostedProduction(): boolean {
  return process.env.VERCEL === "1" || process.env.NODE_ENV === "production";
}

/** `/share-files/...` → URL de `/files/...` na API (fonte do otimizador). */
export function apiFileUrlFromSharePath(sharePath: string): string | null {
  const pathOnly = sharePath.split("?")[0] ?? sharePath;
  if (!pathOnly.startsWith(`${SHARE_FILES_PREFIX}/`)) return null;
  const key = pathOnly.slice(SHARE_FILES_PREFIX.length + 1).replace(/^\//, "");
  if (!key) return null;
  return `${getApiUrl().replace(/\/$/, "")}/files/${key}`;
}

/**
 * WhatsApp costuma ignorar capas muito pesadas (>~300 KB).
 * Em produção, servimos JPEG redimensionado via `/_next/image` no mesmo host.
 */
export function buildOpenGraphImageUrl(resolvedSharePath: string): string {
  const absolute = toAbsoluteShareUrl(resolvedSharePath);
  if (!isHostedProduction()) return absolute;
  const apiFile = apiFileUrlFromSharePath(resolvedSharePath);
  if (!apiFile) return absolute;
  const params = new URLSearchParams({
    url: apiFile,
    w: String(OG_IMAGE_WIDTH),
    q: String(OG_IMAGE_QUALITY),
  });
  return `${getSiteUrl().origin}/_next/image?${params.toString()}`;
}

export function normalizeShareDescription(text: string): string {
  return text.replace(/\s+/g, " ").trim().slice(0, OG_DESCRIPTION_MAX_LENGTH);
}

export function buildShareMetadata(input: {
  title: string;
  description?: string | null;
  /** Capa exclusiva desta página (blog, evento, etc.). */
  imageUrl?: string | null;
  /** Usada só quando `imageUrl` está vazia (ex.: capa publicada da home). */
  fallbackShareImage?: string | null;
  path?: string;
  type?: "website" | "article";
}): Metadata {
  const title = input.title.trim() || SITE_NAME;
  const description = normalizeShareDescription(
    input.description?.trim() || SITE_DESCRIPTION,
  );
  const explicitImage = input.imageUrl?.trim();
  const resolvedImage = resolveShareImageUrl(
    explicitImage || input.fallbackShareImage?.trim() || DEFAULT_SHARE_IMAGE,
  );
  const image = buildOpenGraphImageUrl(resolvedImage);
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
      images: [
        {
          url: image,
          width: OG_IMAGE_WIDTH,
          height: Math.round((OG_IMAGE_WIDTH * 3) / 4),
          alt: title,
        },
      ],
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
