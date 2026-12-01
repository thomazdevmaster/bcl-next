import { describe, expect, it } from "vitest";

import {
  ASSOCIATE_UPDATE_SHARE_IMAGE,
  DEFAULT_SHARE_IMAGE,
  SITE_DESCRIPTION,
  SITE_NAME,
  buildShareMetadata,
  resolveShareImageUrl,
} from "./shareMetadata";

describe("resolveShareImageUrl", () => {
  it("reescreve capa da API para /share-files no mesmo host", () => {
    expect(
      resolveShareImageUrl(
        "https://api.bandacarmelitana.org/files/media/capa.jpg",
      ),
    ).toBe("/share-files/media/capa.jpg");
  });

  it("mantém imagens estáticas do portal", () => {
    expect(resolveShareImageUrl("/imgs/historia-bcl-1940.jpg")).toBe(
      "/imgs/historia-bcl-1940.jpg",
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
      imageUrl: "https://api.bandacarmelitana.org/files/media/capa.png",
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
      images: [
        { url: "/share-files/media/capa.png", alt: "Retreta de São João" },
      ],
    });
    expect(metadata.twitter).toMatchObject({
      card: "summary_large_image",
      title: "Retreta de São João",
      images: ["/share-files/media/capa.png"],
    });
  });

  it("usa defaults institucionais sem descrição nem capa", () => {
    const metadata = buildShareMetadata({ title: "Agenda" });
    expect(metadata.description).toBe(SITE_DESCRIPTION);
    expect(metadata.openGraph).toMatchObject({
      images: [{ url: DEFAULT_SHARE_IMAGE, alt: "Agenda" }],
    });
  });

  it("usa a arte de atualização no link de associado", () => {
    const metadata = buildShareMetadata({
      title: "Atualizar cadastro de associado",
      imageUrl: ASSOCIATE_UPDATE_SHARE_IMAGE,
    });
    expect(metadata.openGraph).toMatchObject({
      images: [
        {
          url: ASSOCIATE_UPDATE_SHARE_IMAGE,
          alt: "Atualizar cadastro de associado",
        },
      ],
    });
  });
});
