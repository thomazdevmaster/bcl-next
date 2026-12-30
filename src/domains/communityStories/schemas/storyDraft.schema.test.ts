import { describe, expect, it } from "vitest";

import { storyDraftSaveSchema, storyDraftSchema } from "./storyDraft.schema";

describe("storyDraftSchema", () => {
  it("exige aceites e textos mínimos", () => {
    const result = storyDraftSchema.safeParse({
      title: "Meu concerto",
      excerpt: "Foi emocionante ver a banda na praça.",
      body: "Desde criança ouvia os ensaios e sonhava em tocar um dia.",
      displayMode: "full",
      imageRightsAccepted: true,
      editorialAccepted: true,
    });
    expect(result.success).toBe(true);
  });

  it("rejeita sem aceite editorial", () => {
    const result = storyDraftSchema.safeParse({
      title: "Meu concerto",
      excerpt: "Foi emocionante ver a banda na praça.",
      body: "Desde criança ouvia os ensaios e sonhava em tocar um dia.",
      displayMode: "initials",
      imageRightsAccepted: true,
      editorialAccepted: false,
    });
    expect(result.success).toBe(false);
  });
});

describe("storyDraftSaveSchema", () => {
  it("permite rascunho sem aceites", () => {
    const result = storyDraftSaveSchema.safeParse({
      title: "Rascunho",
      excerpt: "Resumo do que vou contar.",
      body: "",
      displayMode: "full",
      imageRightsAccepted: false,
      editorialAccepted: false,
    });
    expect(result.success).toBe(true);
  });
});