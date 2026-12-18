import { describe, expect, it } from "vitest";

import { legalPortalPathForDocumentCode } from "./legalContent";

describe("legalPortalPathForDocumentCode", () => {
  it("resolve rotas do rodapé por código", () => {
    expect(legalPortalPathForDocumentCode("DOC-01")).toBe("/privacidade");
    expect(legalPortalPathForDocumentCode("doc-03")).toBe("/termos");
    expect(legalPortalPathForDocumentCode("DOC-07")).toBe("/conduta");
    expect(legalPortalPathForDocumentCode("DOC-08")).toBe("/cookies");
  });

  it("retorna indefinido para código sem página pública", () => {
    expect(legalPortalPathForDocumentCode("DOC-99")).toBeUndefined();
  });
});