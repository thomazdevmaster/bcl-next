import type { Metadata } from "next";

/** Capa institucional usada quando a página não tem imagem própria. */
export const DEFAULT_SHARE_IMAGE = "/imgs/sede.jpg";

export const SITE_NAME = "Banda Carmelitana Luminarense";

export const SITE_DESCRIPTION =
  "Fundada em 1894 em Luminárias (MG): agenda, história, notícias e formação musical da Banda Carmelitana Luminarense.";

export function resolveShareImageUrl(imageUrl?: string | null): string {
  const trimmed = imageUrl?.trim();
  return trimmed || DEFAULT_SHARE_IMAGE;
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
  const image = resolveShareImageUrl(input.imageUrl);

  return {
    title,
    description,
    openGraph: {
      type: input.type ?? "website",
      locale: "pt_BR",
      siteName: SITE_NAME,
      title,
      description,
      ...(input.path ? { url: input.path } : {}),
      images: [{ url: image, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
