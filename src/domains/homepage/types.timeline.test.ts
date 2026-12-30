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

  it("migratesLegacyThreeButtonHeroWithoutDuplicatingSobreHref", () => {
    const document = parseHomepagePayload({
      id: "home",
      updatedAt: "2026-01-01T00:00:00.000Z",
      sections: [
        {
          type: "hero",
          enabled: true,
          eyebrow: "BCL",
          title: "Título",
          subtitle: "Subtítulo",
          imageUrl: "/imgs/img1.jpg",
          links: [
            { label: "Próximos eventos", href: "/agenda" },
            { label: "Blog e galeria", href: "/blog" },
            { label: "Sobre a banda", href: "/sobre" },
          ],
        },
      ],
    });

    const hero = document.sections.find((section) => section.type === "hero");
    expect(hero?.type).toBe("hero");
    if (hero?.type !== "hero") return;
    expect(hero.links.map((link) => link.href)).toEqual([
      "/agenda",
      "/blog",
      "/communityStories",
      "/sobre",
    ]);
    expect(new Set(hero.links.map((link) => link.href)).size).toBe(
      hero.links.length,
    );
  });

  it("injectsExperiencesSectionInCanonicalOrderWhenMissingFromSavedHome", () => {
    const document = parseHomepagePayload({
      id: "home",
      updatedAt: "2026-01-01T00:00:00.000Z",
      sections: [
        {
          type: "blog",
          enabled: true,
          title: "Blog",
          description: "d",
          linkLabel: "Ver",
          limit: 3,
          hideWhenEmpty: true,
        },
        {
          type: "social",
          enabled: true,
          title: "Redes",
          description: "d",
          youtube: { enabled: true, title: "Y", linkLabel: "V", limit: 3 },
          facebook: { enabled: true, title: "F", linkLabel: "V", limit: 3 },
          instagram: { enabled: true, title: "I", linkLabel: "V", limit: 3 },
        },
      ],
    });

    const types = document.sections.map((section) => section.type);
    expect(types).toContain("experiences");
    expect(types.indexOf("blog")).toBeLessThan(types.indexOf("experiences"));
    expect(types.indexOf("experiences")).toBeLessThan(types.indexOf("social"));
    const experiences = document.sections.find(
      (section) => section.type === "experiences",
    );
    expect(experiences?.type).toBe("experiences");
    if (experiences?.type === "experiences") {
      expect(experiences.enabled).toBe(true);
      expect(experiences.hideWhenEmpty).toBe(false);
    }
  });
});