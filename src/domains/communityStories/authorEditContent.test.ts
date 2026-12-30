import { describe, expect, it } from "vitest";

import {
  authorStoryPhotosForEdit,
  communityStoryMediaSrcKey,
  hasRejectedPhotoReviews,
  parseAuthorCorrectionFeedback,
  parseRejectedLinesFromFeedback,
} from "./authorEditContent";

describe("communityStoryMediaSrcKey", () => {
  it("iguala caminho relativo e URL absoluta do mesmo arquivo", () => {
    const key = "/files/community-stories/a.webp";
    expect(communityStoryMediaSrcKey(key)).toBe(key);
    expect(
      communityStoryMediaSrcKey("http://localhost:8089/files/community-stories/a.webp"),
    ).toBe(key);
  });
});

describe("authorStoryPhotosForEdit", () => {
  it("marca fotos com mediaReviews rejeitadas e motivo", () => {
    const author = {
      title: "T",
      excerpt: "E",
      body: "",
      displayMode: "full" as const,
      blocks: [
        {
          id: "p1",
          type: "image" as const,
          src: "/files/a.webp",
          alt: "A",
          caption: "",
          size: "medium" as const,
        },
        {
          id: "p2",
          type: "image" as const,
          src: "http://localhost:8089/files/b.webp",
          alt: "B",
          caption: "",
          size: "medium" as const,
        },
      ],
    };
    const curated = {
      title: "T",
      excerpt: "E",
      mediaReviews: [
        {
          blockId: "p1",
          src: "/files/a.webp",
          status: "included" as const,
        },
        {
          blockId: "p2",
          src: "/files/b.webp",
          status: "rejected" as const,
          reason: "Imagem desfocada",
        },
      ],
    };
    const rows = authorStoryPhotosForEdit(author, curated);
    expect(rows).toHaveLength(2);
    expect(rows[1]?.rejected).toBe(true);
    expect(rows[1]?.rejectionReason).toBe("Imagem desfocada");
  });

  it("usa texto do pedido de correção quando mediaReviews não casam", () => {
    const author = {
      title: "Meu título",
      excerpt: "E",
      body: "",
      displayMode: "full" as const,
      blocks: [
        {
          id: "photo-0",
          type: "image" as const,
          src: "/files/x.webp",
          alt: "Meu título",
          caption: "",
          size: "medium" as const,
        },
        {
          id: "photo-1",
          type: "image" as const,
          src: "/files/y.webp",
          alt: "Meu título",
          caption: "",
          size: "medium" as const,
        },
      ],
    };
    const feedback =
      "Fotos rejeitadas na curadoria:\n1. Foto «photo-0»: ok\n2. Foto «Meu título»: segunda desfocada";
    const rows = authorStoryPhotosForEdit(author, null, feedback);
    expect(rows[1]?.rejected).toBe(true);
    expect(rows[1]?.rejectionReason).toBe("segunda desfocada");
  });
});

describe("parseRejectedLinesFromFeedback", () => {
  it("lê linhas numeradas do feedback", () => {
    const lines = parseRejectedLinesFromFeedback(
      "Fotos rejeitadas na curadoria:\n1. Foto «A»: motivo A\n2. Foto «B»: motivo B\n\nTexto extra",
    );
    expect(lines).toHaveLength(2);
    expect(lines[1]?.reason).toBe("motivo B");
  });
});

describe("parseAuthorCorrectionFeedback", () => {
  it("extrai mensagem geral quando há lista automática de fotos", () => {
    const feedback =
      "Fotos rejeitadas na curadoria:\n1. Foto «A»: desfocada\n\nRevise também o primeiro parágrafo.";
    const parsed = parseAuthorCorrectionFeedback(feedback);
    expect(parsed.autoPhotoListInText).toBe(true);
    expect(parsed.generalMessage).toBe("Revise também o primeiro parágrafo.");
  });
});

describe("hasRejectedPhotoReviews", () => {
  it("detecta rejeições no snapshot ou no texto", () => {
    expect(
      hasRejectedPhotoReviews({
        title: "t",
        excerpt: "e",
        mediaReviews: [
          { blockId: "p", src: "/x", status: "rejected", reason: "ok" },
        ],
      }),
    ).toBe(true);
    expect(
      hasRejectedPhotoReviews(
        null,
        "Fotos rejeitadas na curadoria:\n1. Foto «A»: x",
      ),
    ).toBe(true);
  });
});