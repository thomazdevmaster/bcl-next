import { afterEach, describe, expect, it, vi } from "vitest";

import { loadLegalPolicyDocumentPreview } from "./loadLegalPolicyDocumentPreview";

describe("loadLegalPolicyDocumentPreview", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("usa /public/legal e /public/documents sem autenticação", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/public/legal/DOC-03")) {
        return new Response(
          JSON.stringify([
            {
              title: "Termos de Uso do Portal",
              fileUrl: "/public/documents/9/file",
            },
          ]),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      if (url.includes("/public/documents/9/file")) {
        return new Response(new Blob(["pdf"], { type: "application/pdf" }), {
          status: 200,
          headers: { "Content-Type": "application/pdf" },
        });
      }
      return new Response("not found", { status: 404 });
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await loadLegalPolicyDocumentPreview({
      code: "DOC-03",
      title: "Termos de Uso do Portal",
      documentId: 9,
    });

    expect(result.kind).toBe("pdf");
    expect(result.title).toBe("Termos de Uso do Portal");
    expect(fetchMock.mock.calls.map((call) => String(call[0]))).toEqual(
      expect.arrayContaining([
        expect.stringContaining("/public/legal/DOC-03"),
        expect.stringContaining("/public/documents/9/file"),
      ]),
    );
    expect(
      fetchMock.mock.calls.some((call) => {
        const url = String(call[0]);
        return url.includes("/documents/9") && !url.includes("/public/documents/");
      }),
    ).toBe(false);
  });
});