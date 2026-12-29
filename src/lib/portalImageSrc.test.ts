import { describe, expect, it } from "vitest";

import { portalImageSrc } from "@/lib/portalImageSrc";

describe("portalImageSrc", () => {
  it("reescreve /files da API para share-files no portal", () => {
    expect(
      portalImageSrc(
        "http://localhost:8080/files/media/4873e6dc-d1ca-4009-b96b-baf5e224c354.png",
      ),
    ).toBe("/share-files/media/4873e6dc-d1ca-4009-b96b-baf5e224c354.png");
  });

  it("mantém assets locais", () => {
    expect(portalImageSrc("/imgs/img1.jpg")).toBe("/imgs/img1.jpg");
    expect(portalImageSrc("/assets/logo.png")).toBe("/assets/logo.png");
  });

  it("acrescenta revisão publicada na query", () => {
    expect(
      portalImageSrc("/share-files/media/capa.jpg", 4),
    ).toBe("/share-files/media/capa.jpg?bcl=4");
  });

  it("não acrescenta query em capa estática do Next", () => {
    expect(portalImageSrc("/imgs/img1.jpg", 4)).toBe("/imgs/img1.jpg");
    expect(portalImageSrc("/assets/logo.png", 2)).toBe("/assets/logo.png");
  });
});