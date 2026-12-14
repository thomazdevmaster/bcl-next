// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

import { defaultHomepage } from "@/domains/homepage/types";
import type { MediaPost } from "@/domains/media/types";
import type { Presentation } from "@/domains/presentations/types";

import { HomePageContent } from "./HomePageContent";

const post = (
  id: number,
  title: string,
  publishedAt: string,
  status: MediaPost["status"] = "published",
): MediaPost => ({
  id,
  title,
  slug: `post-${id}`,
  excerpt: `Resumo de ${title}`,
  body: "",
  kind: "article",
  status,
  createdAt: publishedAt,
  updatedAt: publishedAt,
  publishedAt,
});

const event = (id: number, title: string, startsAt: string): Presentation => ({
  id,
  title,
  venue: "Igreja matriz",
  startsAt,
  repertoireIds: [],
  isPublic: true,
  status: "scheduled",
  createdAt: startsAt,
  updatedAt: startsAt,
  eventType: { id: 1, name: "Apresentação/concerto", icon: "event" },
});

describe("HomePageContent", () => {
  afterEach(cleanup);

  it("highlightsTheLatestPostAndTheNextEventUsingEditableSectionTitles", () => {
    const document = defaultHomepage();
    document.sections = document.sections.map((section) =>
      section.type === "events" || section.type === "blog"
        ? section
        : { ...section, enabled: false },
    );

    render(
      <HomePageContent
        document={document}
        events={[
          event(2, "Apresentação de Natal", "2099-12-19T18:00:00.000Z"),
          event(1, "Missa comemorativa", "2099-11-22T22:00:00.000Z"),
        ]}
        posts={[
          post(1, "Encontro antigo", "2026-01-01T12:00:00.000Z"),
          post(2, "Missa dos 132 anos", "2026-11-23T12:00:00.000Z"),
          post(3, "Rascunho interno", "2026-12-01T12:00:00.000Z", "draft"),
        ]}
        feedStatus={{ events: "success", blog: "success" }}
        isLoggedIn={false}
        showEditorLink
      />,
    );

    expect(
      screen.getByRole("link", { name: /Editar página inicial/ }),
    ).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Próximas apresentações" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Do blog" })).toBeTruthy();
    expect(screen.getByText("Próximo compromisso")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Missa comemorativa" })).toBeTruthy();
    expect(screen.getByText("Última publicação")).toBeTruthy();
    expect(
      screen.getByRole("heading", { level: 2, name: "Missa dos 132 anos" }),
    ).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Rascunho interno" })).toBeNull();
    expect(screen.getByRole("heading", { level: 3, name: "Encontro antigo" })).toBeTruthy();
  });

  it("hero actions use pill buttons without text underline on secondaries", () => {
    const document = defaultHomepage();
    document.sections = document.sections.map((section) =>
      section.type === "hero"
        ? section
        : { ...section, enabled: false },
    );

    render(
      <HomePageContent
        document={document}
        events={[]}
        posts={[]}
        feedStatus={{ events: "success", blog: "success" }}
        isLoggedIn={false}
        showEditorLink={false}
      />,
    );

    const blogLink = screen.getByRole("link", { name: /Blog e galeria/i });
    expect(blogLink.className).toContain("btn-outline-secondary");
    expect(blogLink.className).toContain("no-underline");
  });

  it("story gallery cells keep a minimum height for next/image fill", () => {
    const document = defaultHomepage();
    document.sections = document.sections.map((section) =>
      section.type === "story" ? section : { ...section, enabled: false },
    );

    const { container } = render(
      <HomePageContent
        document={document}
        events={[]}
        posts={[]}
        feedStatus={{ events: "success", blog: "success" }}
        isLoggedIn={false}
        showEditorLink={false}
      />,
    );

    const cells = container.querySelectorAll(
      '[data-home-gallery="true"] > div',
    );
    expect(cells.length).toBeGreaterThan(0);
    for (const cell of cells) {
      expect(cell.className).toContain("min-h-[100px]");
      expect(cell.className).toContain("h-full");
      expect(cell.className).not.toContain("min-h-0");
    }
  });
});
