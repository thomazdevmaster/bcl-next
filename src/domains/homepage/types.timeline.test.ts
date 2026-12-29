import { describe, expect, it } from "vitest";

import { parseHomepagePayload } from "@/domains/homepage/types";

describe("parseHomepagePayload timeline migration", () => {
  it("convertsLegacyHighlightsSectionToTimeline", () => {
    const document = parseHomepagePayload({
      id: "home",
      updatedAt: "2026-01-01T00:00:00.000Z",
      sections: [
        {
          type: "highlights",
          enabled: true,
          items: [{ value: "1894", label: "Teste" }],
        },
      ],
    });

    const timeline = document.sections.find(
      (section) => section.type === "timeline",
    );
    expect(timeline?.type).toBe("timeline");
    expect(
      document.sections.some((section) => section.type === "highlights"),
    ).toBe(false);
  });

  it("dropsLegacyTransparencySectionFromSavedHome", () => {
    const document = parseHomepagePayload({
      id: "home",
      updatedAt: "2026-01-01T00:00:00.000Z",
      sections: [
        {
          type: "transparency",
          enabled: true,
          title: "Transparência",
          body: "Texto antigo",
          cnpjLabel: "CNPJ",
          cnpj: "20.408.324/0001-70",
          linkLabel: "Ver documentos",
        },
      ],
    });

    expect(
      document.sections.some((section) => section.type === "transparency"),
    ).toBe(false);
  });
});