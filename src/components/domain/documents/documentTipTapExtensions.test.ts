import { describe, expect, it } from "vitest";

import {
  DOCUMENT_PAGE_SIZES,
  TEMPLATE_VARIABLE_SUGGESTIONS,
  createDocumentTipTapExtensions,
} from "./documentTipTapExtensions";

describe("documentTipTapExtensions", () => {
  it("exposes A4 page size for pagination", () => {
    expect(DOCUMENT_PAGE_SIZES.A4.pageWidth).toBeGreaterThan(700);
    expect(DOCUMENT_PAGE_SIZES.A4.pageHeight).toBeGreaterThan(1000);
  });

  it("lists template variable suggestions", () => {
    expect(TEMPLATE_VARIABLE_SUGGESTIONS).toContain("instituicao.nome");
    expect(TEMPLATE_VARIABLE_SUGGESTIONS).toContain("documento.versao");
  });

  it("builds the TipTap extension stack", () => {
    const extensions = createDocumentTipTapExtensions({
      headerHtml: "BCL",
      footerHtml: "CNPJ",
    });
    expect(extensions.length).toBeGreaterThan(8);
  });
});
