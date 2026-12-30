// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

import { defaultHomepage } from "@/domains/homepage/types";
import type { PortalSocialFeedsDocument } from "@/domains/social/types";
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

const emptySocialFeeds: PortalSocialFeedsDocument = {
  fetchedAt: "",
  networks: {},
};

const sampleSocialFeeds: PortalSocialFeedsDocument = {
  fetchedAt: "2026-03-29T12:00:00Z",
  networks: {
    youtube: {
      status: "ok",
      profileUrl: "https://www.youtube.com/example",
      items: [
        {
          id: "yt1",
          title: "Concerto de Páscoa",
          publishedAt: "2026-03-10T12:00:00Z",
          url: "https://www.youtube.com/watch?v=yt1",
          thumbnailUrl: "https://i.ytimg.com/vi/yt1/hqdefault.jpg",
        },
        {
          id: "yt2",
          title: "Ensaio aberto",
          publishedAt: "2026-03-09T12:00:00Z",
          url: "https://www.youtube.com/watch?v=yt2",
          thumbnailUrl: "https://i.ytimg.com/vi/yt2/hqdefault.jpg",
        },
        {
          id: "yt3",
          title: "Hino tradicional",
          publishedAt: "2026-03-08T12:00:00Z",
          url: "https://www.youtube.com/watch?v=yt3",
          thumbnailUrl: "https://i.ytimg.com/vi/yt3/hqdefault.jpg",
        },
      ],
    },
    facebook: {
      status: "ok",
      profileUrl: "https://www.facebook.com/example",
      items: [
        {
          id: "fb1",
          title: "Aviso de ensaio",
          publishedAt: "2026-03-07T12:00:00Z",
          url: "https://www.facebook.com/post/1",
          thumbnailUrl: "",
        },
      ],
    },
    instagram: {
      status: "empty",
      profileUrl: "https://www.instagram.com/example",
      items: [],
    },
  },
};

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
        socialFeeds={emptySocialFeeds}
        communityStories={[]}
        feedStatus={{
          events: "success",
          blog: "success",
          experiences: "success",
          social: "success",
        }}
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
    expect(
      screen.queryByRole("heading", { name: "Apresentação de Natal" }),
    ).toBeNull();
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
        socialFeeds={emptySocialFeeds}
        communityStories={[]}
        feedStatus={{
          events: "success",
          blog: "success",
          experiences: "success",
          social: "success",
        }}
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
        socialFeeds={emptySocialFeeds}
        communityStories={[]}
        feedStatus={{
          events: "success",
          blog: "success",
          experiences: "success",
          social: "success",
        }}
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

  it("rendersSocialCardsWithDatesAndHidesEmptyInstagramWhenConfigured", () => {
    const document = defaultHomepage();
    document.sections = document.sections.map((section) =>
      section.type === "social" ? section : { ...section, enabled: false },
    );

    render(
      <HomePageContent
        document={document}
        events={[]}
        posts={[]}
        socialFeeds={sampleSocialFeeds}
        communityStories={[]}
        feedStatus={{
          events: "success",
          blog: "success",
          experiences: "success",
          social: "success",
        }}
        isLoggedIn={false}
        showEditorLink={false}
      />,
    );

    expect(
      screen.getByRole("heading", {
        name: "Veja o que está acontecendo em nossas redes sociais",
      }),
    ).toBeTruthy();
    expect(screen.getByText("10 de mar. de 2026")).toBeTruthy();
    expect(screen.getAllByRole("link", { name: /Concerto de Páscoa/i }).length).toBeGreaterThan(0);
    expect(screen.queryByText("Nenhuma publicação disponível no momento.")).toBeNull();
    expect(screen.queryByRole("heading", { name: "Instagram", level: 3 })).toBeNull();
  });

  it("mostra relatos da comunidade vazios com convite para o primeiro envio", () => {
    const document = defaultHomepage();
    document.sections = document.sections.map((section) =>
      section.type === "experiences" ? section : { ...section, enabled: false },
    );

    const { container } = render(
      <HomePageContent
        document={document}
        events={[]}
        posts={[]}
        socialFeeds={emptySocialFeeds}
        communityStories={[]}
        feedStatus={{
          events: "success",
          blog: "success",
          experiences: "success",
          social: "success",
        }}
        isLoggedIn={false}
        showEditorLink={false}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Relatos da comunidade" }),
    ).toBeTruthy();
    expect(
      screen.getByText("Ainda não existe nenhuma experiência contada."),
    ).toBeTruthy();
    expect(screen.getByText("Seja o primeiro!")).toBeTruthy();
    expect(screen.getByRole("img", { name: "Triste" })).toBeTruthy();
    expect(
      container.querySelector('[data-home-section="experiences"]'),
    ).toBeTruthy();
    const sendLink = screen.getByRole("link", { name: /Enviar relato/i });
    expect(sendLink.getAttribute("href")).toContain("/login");
    expect(sendLink.getAttribute("href")).toContain("communityStories%2Fcontar");
  });
});
