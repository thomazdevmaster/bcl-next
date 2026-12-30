// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import type { CommunityStory } from "@/domains/communityStories/types";

import { GestaoCommunityStoryCard } from "./GestaoCommunityStoryCard";

afterEach(() => {
  cleanup();
});

const baseStory: CommunityStory = {
  id: 2,
  status: "submitted",
  authorUserId: 4,
  title: "Relato na fila",
  excerpt: "Trecho.",
  authorSnapshot: {
    title: "Relato na fila",
    excerpt: "Trecho.",
    body: "Corpo",
    displayMode: "full",
  },
  curatedSnapshot: { title: "", excerpt: "" },
  createdAt: "2026-12-30T12:00:00.000Z",
  updatedAt: "2026-12-30T12:00:00.000Z",
};

describe("GestaoCommunityStoryCard", () => {
  it("link de analisar usa cor acessível", () => {
    render(<GestaoCommunityStoryCard story={baseStory} />);

    const action = screen.getByRole("link", { name: /analisar/i });
    expect(action.className).toContain("text-[var(--color-brand-strong)]");
  });
});