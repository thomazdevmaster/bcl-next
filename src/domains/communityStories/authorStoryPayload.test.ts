import { describe, expect, it } from "vitest";

import {
  authorStoryHasContent,
  authorStoryRequestBody,
} from "./authorStoryPayload";

describe("authorStoryHasContent", () => {
  it("exige texto ou foto", () => {
    expect(authorStoryHasContent("", 0)).toBe(false);
    expect(authorStoryHasContent("Olá", 0)).toBe(true);
    expect(authorStoryHasContent("", 1)).toBe(true);
  });
});

describe("authorStoryRequestBody", () => {
  it("monta blocos de foto", () => {
    const body = authorStoryRequestBody(
      {
        title: "Show",
        excerpt: "Foi lindo na praça central.",
        body: "Texto do relato aqui.",
        displayMode: "full",
        imageRightsAccepted: false,
        editorialAccepted: false,
      },
      [{ src: "/files/a.webp" }],
    );
    expect(body.blocks).toHaveLength(1);
  });
});