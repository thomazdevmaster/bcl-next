import { describe, expect, it } from "vitest";

import type { PostBlock } from "@/domains/media/types";

import {
  coverImageCandidates,
  resolveCardCoverForSave,
} from "./cardCover";

const image = (
  id: string,
  src: string,
): Extract<PostBlock, { type: "image" }> => ({
  id,
  type: "image",
  src,
  alt: id,
  caption: "",
  size: "medium",
});

describe("coverImageCandidates", () => {
  it("ignora fotos rejeitadas", () => {
    const blocks: PostBlock[] = [image("p1", "/a.webp"), image("p2", "/b.webp")];
  const candidates = coverImageCandidates(blocks, [
      { block: blocks[0] as Extract<PostBlock, { type: "image" }>, rejected: false, rejectionReason: "" },
      { block: blocks[1] as Extract<PostBlock, { type: "image" }>, rejected: true, rejectionReason: "x" },
    ]);
    expect(candidates).toHaveLength(1);
    expect(candidates[0]?.src).toBe("/a.webp");
  });
});

describe("resolveCardCoverForSave", () => {
  it("usa a única foto automaticamente", () => {
    const blocks: PostBlock[] = [image("p1", "/only.webp")];
    const images = [
      { block: blocks[0] as Extract<PostBlock, { type: "image" }>, rejected: false, rejectionReason: "" },
    ];
    expect(resolveCardCoverForSave(blocks, images, null)).toBe("/only.webp");
  });

  it("exige escolha quando há várias fotos", () => {
    const blocks: PostBlock[] = [image("p1", "/a.webp"), image("p2", "/b.webp")];
    const images = blocks.map((block) => ({
      block: block as Extract<PostBlock, { type: "image" }>,
      rejected: false,
      rejectionReason: "",
    }));
    expect(resolveCardCoverForSave(blocks, images, null)).toBeNull();
    expect(resolveCardCoverForSave(blocks, images, "/b.webp")).toBe("/b.webp");
  });
});