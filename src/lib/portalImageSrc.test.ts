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
});