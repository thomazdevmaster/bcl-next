import { describe, expect, it } from "vitest";

import { postMediaSrc } from "./postMediaSrc";

describe("postMediaSrc", () => {
  it("reescreve /files e URLs http da API local para share-files", () => {
    expect(postMediaSrc("/files/media/foto.webp")).toBe(
      "/share-files/media/foto.webp",
    );
    expect(postMediaSrc("http://localhost:8089/files/media/foto.webp")).toBe(
      "/share-files/media/foto.webp",
    );
  });
});