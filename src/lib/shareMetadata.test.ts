import { describe, expect, it, vi } from "vitest";

vi.mock("@/config/environment", () => ({
  getSiteUrl: () => new URL("https://www.bandacarmelitana.org"),
  getApiUrl: () => "https://api.bandacarmelitana.org",
}));

import {
  ASSOCIATE_UPDATE_SHARE_IMAGE,
  DEFAULT_SHARE_IMAGE,
  SITE_DESCRIPTION,
  SITE_NAME,
  apiFileUrlFromSharePath,
  buildOpenGraphImageUrl,
  buildShareMetadata,
  normalizeShareDescription,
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

describe("apiFileUrlFromSharePath", () => {
  it("mapeia share-files para a API", () => {
    expect(apiFileUrlFromSharePath("/share-files/media/capa.jpg")).toBe(
      "https://api.bandacarmelitana.org/files/media/capa.jpg",
    );
  });
});

describe("buildOpenGraphImageUrl", () => {
  it("usa otimizador next/image em produção para capas da API", () => {
    vi.stubEnv("VERCEL", "1");
    const url = buildOpenGraphImageUrl("/share-files/media/capa.jpg");
    expect(url).toContain("https://www.bandacarmelitana.org/_next/image?");
    expect(url).toContain(
      encodeURIComponent(
        "https://api.bandacarmelitana.org/files/media/capa.jpg",
      ),
    );
    vi.unstubAllEnvs();
  });
});

describe("normalizeShareDescription", () => {
  it("colapsa quebras de linha para preview social", () => {
    expect(normalizeShareDescription("Linha 1\n\nLinha 2")).toBe(
      "Linha 1 Linha 2",
    );
  });
});

describe("buildShareMetadata", () => {
  it("preenche título, descrição e imagem no Open Graph e Twitter", () => {
    vi.stubEnv("VERCEL", "1");
    const metadata = buildShareMetadata({
      title: "Retreta de São João",
      description: "Resumo da matéria",
      imageUrl: "https://api.bandacarmelitana.org/files/media/capa.png",
      path: "/blog/retreta",
      type: "article",
    });

    expect(metadata.title).toBe("Retreta de São João");
    expect(metadata.description).toBe("Resumo da matéria");
    const ogImage = metadata.openGraph?.images?.[0];
    expect(ogImage).toMatchObject({
      alt: "Retreta de São João",
      width: 1200,
    });
    expect(String(ogImage?.url)).toContain("/_next/image?");
    expect(metadata.openGraph).toMatchObject({
      type: "article",
      siteName: SITE_NAME,
      title: "Retreta de São João",
      description: "Resumo da matéria",
      url: "https://www.bandacarmelitana.org/blog/retreta",
    });
    expect(metadata.twitter).toMatchObject({
      card: "summary_large_image",
      title: "Retreta de São João",
    });
    expect(String(metadata.twitter?.images?.[0])).toContain("/_next/image?");
    vi.unstubAllEnvs();
  });

  it("usa fallback da home quando a rota não define capa", () => {
    vi.stubEnv("VERCEL", "1");
    const metadata = buildShareMetadata({
      title: "Agenda",
      fallbackShareImage: "/share-files/branding/cover.jpg?bcl=2",
    });
    expect(metadata.description).toBe(SITE_DESCRIPTION);
    const imageUrl = String(metadata.openGraph?.images?.[0]?.url ?? "");
    expect(imageUrl).toContain("/_next/image?");
    expect(imageUrl).toContain(
      encodeURIComponent(
        "https://api.bandacarmelitana.org/files/branding/cover.jpg",
      ),
    );
    vi.unstubAllEnvs();
  });

  it("prioriza imageUrl da página em relação ao fallback do portal", () => {
    const metadata = buildShareMetadata({
      title: "História",
      imageUrl: "/imgs/historia-livro-capa.png",
      fallbackShareImage: "/share-files/branding/cover.jpg",
    });
    expect(metadata.openGraph?.images?.[0]).toMatchObject({
      url: "https://www.bandacarmelitana.org/imgs/historia-livro-capa.png",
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
          url: `https://www.bandacarmelitana.org${ASSOCIATE_UPDATE_SHARE_IMAGE}`,
          alt: "Atualizar cadastro de associado",
        },
      ],
    });
  });
});
