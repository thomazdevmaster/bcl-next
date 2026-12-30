import { describe, expect, it } from "vitest";

import { serializeCuratorFormState } from "./curatorFormState";

describe("serializeCuratorFormState", () => {
  it("detecta mudança em campos e fotos", () => {
    const base = serializeCuratorFormState({
      title: "T",
      excerpt: "E",
      note: "",
      cardCoverSrc: null,
      curatedBlocks: [{ id: "t", type: "text", text: "<p>x</p>" }],
      curatedImages: [],
    });
    const changed = serializeCuratorFormState({
      title: "T2",
      excerpt: "E",
      note: "",
      cardCoverSrc: null,
      curatedBlocks: [{ id: "t", type: "text", text: "<p>x</p>" }],
      curatedImages: [],
    });
    expect(base).not.toBe(changed);
  });
});