import { describe, expect, it } from "vitest";

import { buildMetadataIcons, buildWebManifest } from "@/lib/portalBranding";
import { SITE_NAME } from "@/lib/shareMetadata";

describe("buildWebManifest", () => {
  it("usa o nome curto Banda Carmelitana e ícones publicados", () => {
    const manifest = buildWebManifest({
      revision: 1,
      publishedAt: "2026-01-01T00:00:00.000Z",
      logoUrl: "/assets/logo.png",
      coverUrl: "/imgs/img1.jpg",
      icons: {
        faviconPng: "/icons/favicon.png",
        icon192: "https://api/files/branding/icon-192.png?v=1",
        icon512: "https://api/files/branding/icon-512.png?v=1",
        maskable512: "https://api/files/branding/icon-maskable-512.png?v=1",
        appleTouch: "https://api/files/branding/apple-touch-icon.png?v=1",
      },
    });
    expect(manifest.short_name).toBe("Banda Carmelitana");
    expect(manifest.name).toBe(SITE_NAME);
    expect(manifest.icons?.[0]?.src).toBe(
      "/share-files/branding/icon-192.png?v=1",
    );

    const tabIcons = buildMetadataIcons({
      revision: 2,
      publishedAt: "2026-01-01T00:00:00.000Z",
      logoUrl: "/assets/logo.png",
      coverUrl: "/imgs/img1.jpg",
      icons: {
        faviconPng: "/icons/favicon.png",
        icon192: "/icons/icon-192.png",
        icon512: "/icons/icon-512.png",
        maskable512: "/icons/icon-maskable-512.png",
        appleTouch: "/icons/apple-touch-icon.png",
      },
    });
    expect(tabIcons.icon?.[0]?.url).toBe("/icon?bcl=2");
  });
});