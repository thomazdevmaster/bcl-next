import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/portalBranding.server", () => ({
  fetchPortalHomepageDocument: vi.fn(),
}));

import { defaultHomepage } from "@/domains/homepage/types";
import { fetchPortalHomepageDocument } from "@/lib/portalBranding.server";

import { getPortalShareCoverPath } from "./portalShareCover.server";

describe("getPortalShareCoverPath", () => {
  it("usa capa publicada custom em share-files", async () => {
    vi.mocked(fetchPortalHomepageDocument).mockResolvedValue({
      ...defaultHomepage(),
      branding: {
        ...defaultHomepage().branding,
        coverSource: "custom",
        coverCustomUrl: "https://api.bandacarmelitana.org/files/branding/cover.jpg",
        publishedRevision: 3,
        published: {
          revision: 3,
          publishedAt: "2026-01-01T00:00:00.000Z",
          logoUrl: "/assets/logo.png",
          coverUrl: "https://api.bandacarmelitana.org/files/branding/cover.jpg?v=3",
          icons: {
            faviconPng: "",
            icon192: "",
            icon512: "",
            maskable512: "",
            appleTouch: "",
          },
        },
      },
    });
    await expect(getPortalShareCoverPath()).resolves.toBe(
      "/share-files/branding/cover.jpg?bcl=3",
    );
  });
});