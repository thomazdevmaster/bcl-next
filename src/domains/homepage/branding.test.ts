import { describe, expect, it } from "vitest";

import {
  DEFAULT_PORTAL_COVER_PATH,
  DEFAULT_PORTAL_LOGO_PATH,
  defaultPortalBranding,
  parsePortalBranding,
  resolvePortalCoverUrl,
  resolvePortalCoverUrlPublic,
  resolvePortalLogoUrl,
  resolvePortalLogoUrlPublic,
  syncHomepageBranding,
  validatePortalBranding,
} from "@/domains/homepage/branding";
import { defaultHomepage } from "@/domains/homepage/types";

describe("portal branding", () => {
  it("prioriza capa personalizada em relação ao snapshot publicado antigo", () => {
    expect(
      resolvePortalCoverUrl({
        ...defaultPortalBranding(),
        coverSource: "custom",
        coverCustomUrl: "https://api.example/files/media/cover.png",
        published: {
          revision: 1,
          publishedAt: "2026-01-01T00:00:00.000Z",
          logoUrl: DEFAULT_PORTAL_LOGO_PATH,
          coverUrl: DEFAULT_PORTAL_COVER_PATH,
          icons: {
            faviconPng: "",
            icon192: "",
            icon512: "",
            maskable512: "",
            appleTouch: "",
          },
        },
      }),
    ).toBe("https://api.example/files/media/cover.png");
  });

  it("usa snapshot publicado no portal quando há revisão", () => {
    expect(
      resolvePortalCoverUrlPublic({
        ...defaultPortalBranding(),
        coverSource: "custom",
        coverCustomUrl: "https://api.example/files/media/draft.jpg",
        publishedRevision: 3,
        published: {
          revision: 3,
          publishedAt: "2026-01-01T00:00:00.000Z",
          logoUrl: DEFAULT_PORTAL_LOGO_PATH,
          coverUrl: "https://api.example/files/media/live.jpg",
          icons: {
            faviconPng: "",
            icon192: "",
            icon512: "",
            maskable512: "",
            appleTouch: "",
          },
        },
      }),
    ).toBe("https://api.example/files/media/live.jpg");
    expect(
      resolvePortalLogoUrlPublic({
        ...defaultPortalBranding(),
        appIconSource: "custom",
        appIconCustomUrl: "https://api.example/files/media/draft-logo.png",
        publishedRevision: 2,
        published: {
          revision: 2,
          publishedAt: "2026-01-01T00:00:00.000Z",
          logoUrl: "https://api.example/files/branding/logo.png",
          coverUrl: DEFAULT_PORTAL_COVER_PATH,
          icons: {
            faviconPng: "",
            icon192: "",
            icon512: "",
            maskable512: "",
            appleTouch: "",
          },
        },
      }),
    ).toBe("https://api.example/files/branding/logo.png");
  });

  it("mantém caminhos padrão quando a origem é default", () => {
    const branding = defaultPortalBranding();
    expect(resolvePortalLogoUrl(branding)).toBe(DEFAULT_PORTAL_LOGO_PATH);
    expect(resolvePortalCoverUrl(branding)).toBe(DEFAULT_PORTAL_COVER_PATH);
    expect(
      resolvePortalCoverUrl({
        ...branding,
        published: {
          revision: 1,
          publishedAt: "2026-01-01T00:00:00.000Z",
          logoUrl: DEFAULT_PORTAL_LOGO_PATH,
          coverUrl: "https://api.example/old-cover.png",
          icons: {
            faviconPng: "",
            icon192: "",
            icon512: "",
            maskable512: "",
            appleTouch: "",
          },
        },
      }),
    ).toBe(DEFAULT_PORTAL_COVER_PATH);
  });

  it("sincroniza a capa do hero com a configuração de branding", () => {
    const document = defaultHomepage();
    const synced = syncHomepageBranding({
      ...document,
      branding: {
        ...defaultPortalBranding(),
        coverSource: "custom",
        coverCustomUrl: "https://api.example/files/pages/cover.jpg",
      },
    });
    const hero = synced.sections.find((section) => section.type === "hero");
    expect(hero && hero.type === "hero" ? hero.imageUrl : "").toBe(
      "https://api.example/files/pages/cover.jpg",
    );
  });

  it("valida envio personalizado sem arquivo", () => {
    expect(
      validatePortalBranding({
        ...defaultPortalBranding(),
        appIconSource: "custom",
      }),
    ).toMatch(/ícone/i);
  });

  it("interpreta bloco publicado da API", () => {
    const parsed = parsePortalBranding({
      appIconSource: "default",
      published: {
        revision: 2,
        publishedAt: "2026-01-01T00:00:00.000Z",
        logoUrl: DEFAULT_PORTAL_LOGO_PATH,
        coverUrl: DEFAULT_PORTAL_COVER_PATH,
        icons: {
          faviconPng: "https://api/icon.png?v=2",
          icon192: "https://api/icon-192.png?v=2",
          icon512: "https://api/icon-512.png?v=2",
          maskable512: "https://api/maskable.png?v=2",
          appleTouch: "https://api/apple.png?v=2",
        },
      },
    });
    expect(parsed.published?.revision).toBe(2);
    expect(parsed.published?.icons.icon192).toContain("icon-192");
  });
});