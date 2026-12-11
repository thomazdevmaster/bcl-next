import type { MetadataRoute } from "next";

import {
  DEFAULT_PORTAL_COVER_PATH,
  DEFAULT_PORTAL_LOGO_PATH,
  PORTAL_MANIFEST_SHORT_NAME,
  type PortalBrandingPublished,
  defaultPortalBranding,
  parsePortalBranding,
} from "@/domains/homepage/branding";
import { parseHomepagePayload } from "@/domains/homepage/types";
import { portalImageSrc } from "@/lib/portalImageSrc";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/shareMetadata";

export const STATIC_PWA_ICONS = {
  faviconPng: "/icons/favicon.png",
  icon192: "/icons/icon-192.png",
  icon512: "/icons/icon-512.png",
  maskable512: "/icons/icon-maskable-512.png",
  appleTouch: "/icons/apple-touch-icon.png",
} as const;

const THEME_COLOR = "#0b1c2c";

export function publishedIconsOrFallback(
  published: PortalBrandingPublished | null | undefined,
): PortalBrandingPublished["icons"] {
  if (published?.icons?.icon192 && published.icons.icon512) {
    return published.icons;
  }
  return { ...STATIC_PWA_ICONS };
}

export function buildMetadataIcons(
  published: PortalBrandingPublished | null | undefined,
) {
  const revision = published?.revision ?? 0;
  const cacheSuffix = revision > 0 ? `?bcl=${revision}` : "";
  return {
    icon: [
      { url: `/icon${cacheSuffix}`, sizes: "32x32", type: "image/png" },
      { url: `/icon${cacheSuffix}`, sizes: "192x192", type: "image/png" },
    ],
    shortcut: [{ url: `/icon${cacheSuffix}`, type: "image/png" }],
    apple: [
      {
        url: `/apple-icon${cacheSuffix}`,
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}

/** Ícones do PWA no mesmo host do portal (requisito comum de instalação). */
function manifestIconSrc(url: string): string {
  return portalImageSrc(url);
}

export function buildWebManifest(
  published: PortalBrandingPublished | null | undefined,
): MetadataRoute.Manifest {
  const icons = publishedIconsOrFallback(published);
  return {
    id: "/",
    name: SITE_NAME,
    short_name: PORTAL_MANIFEST_SHORT_NAME,
    description: SITE_DESCRIPTION,
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: THEME_COLOR,
    theme_color: THEME_COLOR,
    lang: "pt-BR",
    icons: [
      {
        src: manifestIconSrc(icons.icon192),
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: manifestIconSrc(icons.icon512),
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: manifestIconSrc(icons.maskable512),
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}

export function extractPublishedFromHomepagePayload(
  payload: unknown,
): PortalBrandingPublished | null {
  const document = parseHomepagePayload(payload);
  return document.branding?.published ?? null;
}

export function extractBrandingFromHomepagePayload(payload: unknown) {
  if (typeof payload !== "object" || payload === null) {
    return defaultPortalBranding();
  }
  const row = Array.isArray(payload) ? payload[0] : payload;
  if (typeof row !== "object" || row === null) {
    return defaultPortalBranding();
  }
  const record = row as Record<string, unknown>;
  return parsePortalBranding(record.branding);
}

export function defaultPortalVisuals() {
  return {
    logoUrl: DEFAULT_PORTAL_LOGO_PATH,
    coverUrl: DEFAULT_PORTAL_COVER_PATH,
    icons: { ...STATIC_PWA_ICONS },
  };
}