// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import type { CommunityStory } from "@/domains/communityStories/types";

import { MyCommunityStoryCard } from "./MyCommunityStoryCard";

afterEach(() => {
  cleanup();
});

const baseStory: CommunityStory = {
  id: 1,
  status: "revision_requested",
  authorUserId: 9,
  title: "Meu momento",
  excerpt: "Texto do relato.",
  authorSnapshot: {
    title: "Meu momento",
    excerpt: "Texto do relato.",
    body: "Corpo",
    displayMode: "full",
  },
  curatedSnapshot: { title: "", excerpt: "" },
  createdAt: "2026-12-30T12:00:00.000Z",
  updatedAt: "2026-12-30T12:00:00.000Z",
};

describe("MyCommunityStoryCard", () => {
  it("usa link de ação com cor acessível", () => {
    render(<MyCommunityStoryCard story={baseStory} />);

    const action = screen.getByRole("link", { name: /ajustar e reenviar/i });
    expect(action.className).toContain("text-[var(--color-brand-strong)]");
    expect(action.className).not.toContain("text-[var(--accent)]");
  });

  it("oferece continuar rascunho", () => {
    render(
      <MyCommunityStoryCard
        story={{ ...baseStory, status: "draft" }}
      />,
    );
    const action = screen.getByRole("link", { name: /continuar rascunho/i });
    expect(action.getAttribute("href")).toBe("/communityStories/minhas/1/editar");
  });
});