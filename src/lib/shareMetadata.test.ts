import { describe, expect, it } from "vitest";

import {
  DEFAULT_SHARE_IMAGE,
  SITE_DESCRIPTION,
  SITE_NAME,
  buildShareMetadata,
  resolveShareImageUrl,
} from "./shareMetadata";

describe("resolveShareImageUrl", () => {
  it("usa a capa informada quando existe", () => {
    expect(resolveShareImageUrl(" https://cdn.example/capa.jpg ")).toBe(
      "https://cdn.example/capa.jpg",
    );
  });

  it("cai na sede quando não há capa", () => {
    expect(resolveShareImageUrl(null)).toBe(DEFAULT_SHARE_IMAGE);
    expect(resolveShareImageUrl("")).toBe(DEFAULT_SHARE_IMAGE);
    expect(resolveShareImageUrl("   ")).toBe(DEFAULT_SHARE_IMAGE);
  });
});

describe("buildShareMetadata", () => {
  it("preenche título, descrição e imagem no Open Graph e Twitter", () => {
    const metadata = buildShareMetadata({
      title: "Retreta de São João",
      description: "Resumo da matéria",
      imageUrl: "https://api.example/files/capa.png",
      path: "/blog/retreta",
      type: "article",
    });

    expect(metadata.title).toBe("Retreta de São João");
    expect(metadata.description).toBe("Resumo da matéria");
    expect(metadata.openGraph).toMatchObject({
      type: "article",
      siteName: SITE_NAME,
      title: "Retreta de São João",
      description: "Resumo da matéria",
      url: "/blog/retreta",
      images: [{ url: "https://api.example/files/capa.png", alt: "Retreta de São João" }],
    });
    expect(metadata.twitter).toMatchObject({
      card: "summary_large_image",
      title: "Retreta de São João",
      images: ["https://api.example/files/capa.png"],
    });
  });

  it("usa defaults institucionais sem descrição nem capa", () => {
    const metadata = buildShareMetadata({ title: "Agenda" });
    expect(metadata.description).toBe(SITE_DESCRIPTION);
    expect(metadata.openGraph).toMatchObject({
      images: [{ url: DEFAULT_SHARE_IMAGE, alt: "Agenda" }],
    });
  });
});
