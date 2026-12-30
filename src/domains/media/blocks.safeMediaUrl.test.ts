import { describe, expect, it } from "vitest";

import { readBlocks } from "./blocks";

describe("safeMediaUrl via readBlocks", () => {
  it("preserva URL http da API em blocos de imagem", () => {
    const blocks = readBlocks({
      body: "",
      blocks: [
        {
          id: "p1",
          type: "image",
          src: "http://localhost:8089/files/media/foto.webp",
          alt: "",
          caption: "",
          size: "medium",
        },
      ],
    });
    expect(blocks[0]?.type).toBe("image");
    if (blocks[0]?.type === "image") {
      expect(blocks[0].src).toBe("http://localhost:8089/files/media/foto.webp");
    }
  });
});