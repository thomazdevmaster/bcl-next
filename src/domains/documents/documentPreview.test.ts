/** @vitest-environment jsdom */

import { describe, expect, it, vi } from "vitest";

import {
  documentPdfPreviewSrc,
  supportsEmbeddedPdfPreview,
  withDocumentLinksOpeningInNewTab,
} from "./documentPreview";

describe("documentPdfPreviewSrc", () => {
  it("usa zoom 100% no desktop com leitor embutido", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    expect(documentPdfPreviewSrc("blob:abc")).toBe(
      "blob:abc#zoom=100&toolbar=1",
    );
    vi.unstubAllGlobals();
  });

  it("ajusta visualização em viewport estreita", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query.includes("max-width"),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    expect(documentPdfPreviewSrc("blob:abc")).toBe(
      "blob:abc#view=FitH&toolbar=1",
    );
    vi.unstubAllGlobals();
  });
});

describe("withDocumentLinksOpeningInNewTab", () => {
  it("força nova guia mesmo quando o HTML pede a mesma aba", () => {
    const html = withDocumentLinksOpeningInNewTab(
      '<html><head><meta charset="UTF-8"/></head><body><a href="https://google.com" target="_self">clique aqui</a></body></html>',
    );
    expect(html).toContain('<base target="_blank" />');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain(">clique aqui</a>");
    expect(html).not.toContain('target="_self"');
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