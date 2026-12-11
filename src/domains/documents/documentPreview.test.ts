/** @vitest-environment jsdom */

import { describe, expect, it, vi } from "vitest";

import {
  documentPdfPreviewSrc,
  supportsEmbeddedPdfPreview,
} from "./documentPreview";

describe("documentPdfPreviewSrc", () => {
  it("ajusta visualização do PDF no leitor embutido", () => {
    expect(documentPdfPreviewSrc("blob:abc")).toBe(
      "blob:abc#view=FitH&toolbar=1",
    );
  });
});

describe("supportsEmbeddedPdfPreview", () => {
  it("desativa iframe PDF em viewport estreita", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query.includes("max-width"),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    expect(supportsEmbeddedPdfPreview()).toBe(false);
    vi.unstubAllGlobals();
  });
});