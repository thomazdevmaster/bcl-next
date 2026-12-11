import { describe, expect, it, vi } from "vitest";

import type { Presentation } from "@/domains/presentations/types";

import { buildAgendaEventShareMetadata } from "./agendaEventMetadata";

vi.mock("@/config/environment", () => ({
  getSiteUrl: () => new URL("https://www.bandacarmelitana.org"),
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
  it("uses title, description e capa via share-files absolutos", () => {
    const metadata = buildAgendaEventShareMetadata("6", baseEvent);
    expect(metadata.openGraph).toMatchObject({
      title: "Apresentação de teste",
      description: "Descrição curta",
      url: "https://www.bandacarmelitana.org/agenda/6",
      images: [
        {
          url: "https://www.bandacarmelitana.org/share-files/media/capa.jpg",
          alt: "Apresentação de teste",
        },
      ],
    });
  });

  it("falls back quando o evento não é público na API", () => {
    const metadata = buildAgendaEventShareMetadata("99", null);
    expect(metadata.openGraph).toMatchObject({
      title: "Evento na agenda",
      url: "https://www.bandacarmelitana.org/agenda/99",
    });
  });
});