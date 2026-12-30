import { describe, expect, it } from "vitest";

import type { PostBlock } from "@/domains/media/types";

import {
  composeCuratedBlocks,
  composeCuratedSnapshotContent,
  filterPublishableBlocks,
  initialCuratedFromStory,
  resolveSnapshotBlocks,
} from "./curatorContent";

describe("resolveSnapshotBlocks", () => {
  it("injeta corpo quando blocos trazem só imagens", () => {
    const blocks: PostBlock[] = [
      {
        id: "p1",
        type: "image",
        src: "/files/media/a.webp",
        alt: "Foto",
        caption: "",
        size: "medium",
      },
    ];
    const resolved = resolveSnapshotBlocks({
      body: "Texto que sumia na curadoria.",
      blocks,
    });
    expect(resolved.some((b) => b.type === "text")).toBe(true);
    const textBlock = resolved.find(
      (block): block is Extract<PostBlock, { type: "text" }> => block.type === "text",
    );
    expect(textBlock?.text).toContain("Texto que sumia");
    expect(resolved.filter((b) => b.type === "image")).toHaveLength(1);
  });
});

describe("composeCuratedBlocks", () => {
  it("monta texto editado com fotos preservadas", () => {
    const media: PostBlock[] = [
      {
        id: "p1",
        type: "image",
        src: "/files/x.webp",
        alt: "",
        caption: "",
        size: "medium",
      },
    ];
    const blocks = composeCuratedBlocks("<p>Relato revisado.</p>", media);
    expect(blocks).toHaveLength(2);
    expect(blocks[0]?.type).toBe("text");
    expect(blocks[1]?.type).toBe("image");
  });
});

describe("initialCuratedFromStory", () => {
  it("prefere snapshot curado quando existir", () => {
    const author = { body: "Original", blocks: [] as PostBlock[] };
    const curated = {
      blocks: [
        { id: "t", type: "text" as const, text: "<p>Curado</p>" },
      ] satisfies PostBlock[],
    };
    const initial = initialCuratedFromStory(author, curated);
    expect(
      initial.blocks.some(
        (block) => block.type === "text" && block.text.includes("Curado"),
      ),
    ).toBe(true);
  });

  it("mantém fotos do autor quando curado só alterou texto", () => {
    const author = {
      body: "Texto",
      blocks: [
        {
          id: "p1",
          type: "image" as const,
          src: "/files/a.webp",
          alt: "A",
          caption: "",
          size: "medium" as const,
        },
      ],
    };
    const curated = {
      blocks: [{ id: "t", type: "text" as const, text: "<p>Revisado</p>" }],
    };
    const initial = initialCuratedFromStory(author, curated);
    expect(initial.images).toHaveLength(1);
    expect(initial.images[0]?.block.src).toBe("/files/a.webp");
  });

  it("preserva ordem mista texto e foto do curador", () => {
    const author = { body: "", blocks: [] as PostBlock[] };
    const curated = {
      blocks: [
        { id: "t1", type: "text" as const, text: "<p>Um</p>" },
        {
          id: "p1",
          type: "image" as const,
          src: "/files/a.webp",
          alt: "",
          caption: "",
          size: "medium" as const,
        },
        { id: "t2", type: "text" as const, text: "<p>Dois</p>" },
      ],
    };
    const initial = initialCuratedFromStory(author, curated);
    expect(initial.blocks.map((block) => block.id)).toEqual(["t1", "p1", "t2"]);
  });
});

describe("filterPublishableBlocks", () => {
  it("remove só imagens rejeitadas mantendo ordem", () => {
    const blocks: PostBlock[] = [
      { id: "t1", type: "text", text: "<p>A</p>" },
      {
        id: "p1",
        type: "image",
        src: "/ok.webp",
        alt: "",
        caption: "",
        size: "medium",
      },
      {
        id: "p2",
        type: "image",
        src: "/no.webp",
        alt: "",
        caption: "",
        size: "medium",
      },
    ];
    const filtered = filterPublishableBlocks(blocks, new Set(["p2"]));
    expect(filtered.map((b) => b.id)).toEqual(["t1", "p1"]);
  });
});

describe("composeCuratedSnapshotContent", () => {
  it("exclui fotos rejeitadas dos blocos publicáveis", () => {
    const blocks: PostBlock[] = [
      { id: "t", type: "text", text: "<p>Texto</p>" },
      {
        id: "p1",
        type: "image",
        src: "/files/ok.webp",
        alt: "",
        caption: "",
        size: "medium",
      },
      {
        id: "p2",
        type: "image",
        src: "/files/no.webp",
        alt: "",
        caption: "",
        size: "medium",
      },
    ];
    const images = [
      {
        block: blocks[1] as Extract<PostBlock, { type: "image" }>,
        rejected: false,
        rejectionReason: "",
      },
      {
        block: blocks[2] as Extract<PostBlock, { type: "image" }>,
        rejected: true,
        rejectionReason: "Baixa resolução",
      },
    ];
    const { blocks: published, mediaReviews } = composeCuratedSnapshotContent(
      blocks,
      images,
    );
    expect(published.filter((b) => b.type === "image")).toHaveLength(1);
    expect(mediaReviews).toHaveLength(2);
    expect(mediaReviews[1]?.status).toBe("rejected");
    expect(mediaReviews[1]?.reason).toBe("Baixa resolução");
  });
});