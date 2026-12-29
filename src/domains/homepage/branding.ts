import type { HomepageDocument } from "@/domains/homepage/types";

export type PortalAssetSource = "default" | "custom";

export interface PortalBrandingIconsPublished {
  faviconPng: string;
  icon192: string;
  icon512: string;
  maskable512: string;
  appleTouch: string;
}

export interface PortalBrandingPublished {
  revision: number;
  publishedAt: string;
  logoUrl: string;
  coverUrl: string;
  icons: PortalBrandingIconsPublished;
}

export interface PortalBrandingConfig {
  appIconSource: PortalAssetSource;
  appIconCustomUrl: string;
  coverSource: PortalAssetSource;
  coverCustomUrl: string;
  publishedRevision?: number;
  published?: PortalBrandingPublished | null;
}

export const DEFAULT_PORTAL_LOGO_PATH = "/assets/logo.png";
export const DEFAULT_PORTAL_COVER_PATH = "/imgs/img1.jpg";
export const PORTAL_MANIFEST_SHORT_NAME = "Banda Carmelitana";

export function defaultPortalBranding(): PortalBrandingConfig {
  return {
    appIconSource: "default",
    appIconCustomUrl: "",
    coverSource: "default",
    coverCustomUrl: "",
    publishedRevision: 0,
    published: null,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asSource(value: unknown, fallback: PortalAssetSource): PortalAssetSource {
  return value === "custom" ? "custom" : fallback;
}

export function parsePortalBranding(raw: unknown): PortalBrandingConfig {
  const base = defaultPortalBranding();
  if (!isRecord(raw)) return base;

  const publishedRaw = raw.published;
  let published: PortalBrandingPublished | null = null;
  if (isRecord(publishedRaw) && isRecord(publishedRaw.icons)) {
    const icons = publishedRaw.icons;
    published = {
      revision:
        typeof publishedRaw.revision === "number"
          ? publishedRaw.revision
          : Number(publishedRaw.revision) || 0,
      publishedAt:
        typeof publishedRaw.publishedAt === "string"
          ? publishedRaw.publishedAt
          : "",
      logoUrl:
        typeof publishedRaw.logoUrl === "string"
          ? publishedRaw.logoUrl
          : DEFAULT_PORTAL_LOGO_PATH,
      coverUrl:
        typeof publishedRaw.coverUrl === "string"
          ? publishedRaw.coverUrl
          : DEFAULT_PORTAL_COVER_PATH,
      icons: {
        faviconPng:
          typeof icons.faviconPng === "string" ? icons.faviconPng : "",
        icon192: typeof icons.icon192 === "string" ? icons.icon192 : "",
        icon512: typeof icons.icon512 === "string" ? icons.icon512 : "",
        maskable512:
          typeof icons.maskable512 === "string" ? icons.maskable512 : "",
        appleTouch:
          typeof icons.appleTouch === "string" ? icons.appleTouch : "",
      },
    };
  }

  return {
    appIconSource: asSource(raw.appIconSource, base.appIconSource),
    appIconCustomUrl:
      typeof raw.appIconCustomUrl === "string" ? raw.appIconCustomUrl : "",
    coverSource: asSource(raw.coverSource, base.coverSource),
    coverCustomUrl:
      typeof raw.coverCustomUrl === "string" ? raw.coverCustomUrl : "",
    publishedRevision:
      typeof raw.publishedRevision === "number"
        ? raw.publishedRevision
        : Number(raw.publishedRevision) || base.publishedRevision,
    published,
  };
}

export function resolvePortalLogoUrl(
  branding: PortalBrandingConfig,
): string {
  if (
    branding.appIconSource === "custom" &&
    branding.appIconCustomUrl.trim()
  ) {
    return branding.appIconCustomUrl.trim();
  }
  if (branding.appIconSource === "default") {
    return DEFAULT_PORTAL_LOGO_PATH;
  }
  if (branding.published?.logoUrl?.trim()) {
    return branding.published.logoUrl.trim();
  }
  return DEFAULT_PORTAL_LOGO_PATH;
}

export function portalBrandingRevision(branding: PortalBrandingConfig): number {
  if (typeof branding.publishedRevision === "number" && branding.publishedRevision > 0) {
    return branding.publishedRevision;
  }
  const published = branding.published?.revision;
  return typeof published === "number" && published > 0 ? published : 0;
}

/** Brasão e capa já publicados — uso no portal público (evita rascunho divergente do snapshot). */
export function resolvePortalLogoUrlPublic(
  branding: PortalBrandingConfig,
): string {
  if (portalBrandingRevision(branding) > 0) {
    const published = branding.published?.logoUrl?.trim();
    if (published) return published;
  }
  return resolvePortalLogoUrl(branding);
}

export function resolvePortalCoverUrlPublic(
  branding: PortalBrandingConfig,
): string {
  if (portalBrandingRevision(branding) > 0) {
    const published = branding.published?.coverUrl?.trim();
    if (published) return published;
  }
  return resolvePortalCoverUrl(branding);
}

export function resolvePortalCoverUrl(
  branding: PortalBrandingConfig,
): string {
  if (branding.coverSource === "custom" && branding.coverCustomUrl.trim()) {
    return branding.coverCustomUrl.trim();
  }
  if (branding.coverSource === "default") {
    return DEFAULT_PORTAL_COVER_PATH;
  }
  if (branding.published?.coverUrl?.trim()) {
    return branding.published.coverUrl.trim();
  }
  return DEFAULT_PORTAL_COVER_PATH;
}

export function syncHomepageBranding(
  document: HomepageDocument,
): HomepageDocument {
  const branding = document.branding ?? defaultPortalBranding();
  const coverUrl = resolvePortalCoverUrl(branding);
  return {
    ...document,
    branding,
    sections: document.sections.map((section) =>
      section.type === "hero" ? { ...section, imageUrl: coverUrl } : section,
    ),
  };
}

export function validatePortalBranding(
  branding: PortalBrandingConfig,
): string | null {
  if (branding.appIconSource === "custom" && !branding.appIconCustomUrl.trim()) {
    return "Envie o brasão para o ícone do atalho ou volte ao ícone padrão.";
  }
  if (branding.coverSource === "custom" && !branding.coverCustomUrl.trim()) {
    return "Envie a imagem da capa ou volte à capa padrão.";
  }
  return null;
}