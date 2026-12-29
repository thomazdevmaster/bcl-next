import { cache } from "react";

import type { PortalBrandingPublished } from "@/domains/homepage/branding";
import {
  type HomepageDocument,
  parseHomepagePayload,
} from "@/domains/homepage/types";
import {
  buildMetadataIcons,
  buildWebManifest,
  defaultPortalVisuals,
  extractPublishedFromHomepagePayload,
} from "@/lib/portalBranding";
import { getServerApiUrl } from "@/lib/serverApiUrl";

const REVALIDATE_SECONDS = 300;

async function fetchHomepagePayload(
  cacheMode: RequestCache | { next: { revalidate: number } } = {
    next: { revalidate: REVALIDATE_SECONDS },
  },
): Promise<unknown | null> {
  try {
    const response = await fetch(`${getServerApiUrl()}/homepage`, {
      cache: typeof cacheMode === "string" ? cacheMode : undefined,
      ...(typeof cacheMode === "object" ? cacheMode : {}),
    });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}

/** Home para hidratar logo/capa no primeiro paint (sem depender só do fetch no cliente). */
export async function fetchPortalHomepageDocument(): Promise<HomepageDocument | null> {
  const payload = await fetchHomepagePayload("no-store");
  if (!payload) return null;
  return parseHomepagePayload(payload);
}

export const getPortalBrandingPublished = cache(
  async (): Promise<PortalBrandingPublished | null> => {
    const payload = await fetchHomepagePayload();
    if (!payload) return null;
    return extractPublishedFromHomepagePayload(payload);
  },
);

export async function getPortalMetadataIcons() {
  const published = await getPortalBrandingPublished();
  return buildMetadataIcons(published);
}

export async function getPortalWebManifest() {
  let published: PortalBrandingPublished | null = null;
  try {
    const response = await fetch(`${getServerApiUrl()}/homepage`, {
      cache: "no-store",
    });
    if (response.ok) {
      published = extractPublishedFromHomepagePayload(await response.json());
    }
  } catch {
    published = null;
  }
  if (!published) {
    published = await getPortalBrandingPublished();
  }
  return buildWebManifest(published);
}

export async function getPortalVisualDefaults() {
  const published = await getPortalBrandingPublished();
  if (!published) return defaultPortalVisuals();
  return {
    logoUrl: published.logoUrl,
    coverUrl: published.coverUrl,
    icons: published.icons,
  };
}