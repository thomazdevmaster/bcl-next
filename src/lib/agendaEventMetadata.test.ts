import { describe, expect, it, vi } from "vitest";

import type { Presentation } from "@/domains/presentations/types";

import { buildAgendaEventShareMetadata } from "./agendaEventMetadata";

vi.mock("@/config/environment", () => ({
  getSiteUrl: () => new URL("https://www.bandacarmelitana.org"),
  getApiUrl: () => "https://api.bandacarmelitana.org",
}));

vi.mock("@/lib/portalShareCover.server", () => ({
  getPortalShareCoverPath: async () => "/imgs/img1.jpg",
}));

const baseEvent: Presentation = {
  id: 6,
  title: "Apresentação de teste",
  venue: "Praça",
  startsAt: "2099-12-12T03:00:00.000Z",
  description: "Descrição curta",
  coverUrl: "https://api.bandacarmelitana.org/files/media/capa.jpg",
  repertoireIds: [],
  isPublic: true,
  status: "scheduled",
  createdAt: "2099-01-01T00:00:00.000Z",
  updatedAt: "2099-01-01T00:00:00.000Z",
};

describe("buildAgendaEventShareMetadata", () => {
  it("uses title, description e capa otimizada para Open Graph", async () => {
    vi.stubEnv("VERCEL", "1");
    const metadata = await buildAgendaEventShareMetadata("6", baseEvent);
    expect(metadata.openGraph).toMatchObject({
      title: "Apresentação de teste",
      description: "Descrição curta",
      url: "https://www.bandacarmelitana.org/agenda/6",
    });
    const imageUrl = String(metadata.openGraph?.images?.[0]?.url ?? "");
    expect(imageUrl).toContain("/_next/image?");
    expect(imageUrl).toContain(
      encodeURIComponent(
        "https://api.bandacarmelitana.org/files/media/capa.jpg",
      ),
    );
    vi.unstubAllEnvs();
  });

  it("falls back quando o evento não é público na API", async () => {
    const metadata = await buildAgendaEventShareMetadata("99", null);
    expect(metadata.openGraph).toMatchObject({
      title: "Evento na agenda",
      url: "https://www.bandacarmelitana.org/agenda/99",
    });
  });
});