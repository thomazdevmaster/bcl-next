// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { CommunityStoryCard } from "./CommunityStoryCard";

afterEach(() => {
  cleanup();
});

describe("CommunityStoryCard", () => {
  it("usa cores de link acessíveis no rodapé do card", () => {
    render(
      <CommunityStoryCard
        story={{
          id: 1,
          slug: "meu-relato",
          title: "Título do relato",
          excerpt: "Um trecho do texto.",
          authorDisplayName: "Maria",
          publishedAt: "2026-12-30T12:00:00.000Z",
        }}
      />,
    );

    const footerLink = screen.getByRole("link", {
      name: /ler relato da comunidade/i,
    });
    expect(footerLink.className).toContain("text-[var(--color-brand-strong)]");
    expect(footerLink.className).not.toContain("text-[var(--accent)]");
  });

  it("mostra miniatura e foto do autor quando a API envia", () => {
    const { container } = render(
      <CommunityStoryCard
        story={{
          id: 2,
          slug: "com-foto",
          title: "Com fotos",
          excerpt: "Resumo",
          authorDisplayName: "João Silva",
          authorPhotoUrl: "https://example.com/joao.jpg",
          coverUrl: "https://example.com/capa.webp",
          publishedAt: "2026-12-30T12:00:00.000Z",
        }}
      />,
    );

    expect(container.querySelector(".aspect-\\[16\\/10\\]")).not.toBeNull();
    expect(screen.getByAltText(/foto de joão silva/i)).toBeTruthy();
  });
});