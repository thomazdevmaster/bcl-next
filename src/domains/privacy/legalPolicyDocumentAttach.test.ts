import { describe, expect, it, vi } from "vitest";

import {
  legalPolicyFromTemplateHref,
  legalPolicyUploadHref,
  parseLegalPolicyAttachFromSearchParams,
  finalizeLegalPolicyDocumentLink,
} from "./legalPolicyDocumentAttach";

vi.mock("@/domains/documents/api", () => ({
  patchDocumentPublicationFields: vi.fn(),
}));

vi.mock("./api", () => ({
  updateLegalAcceptancePolicy: vi.fn(),
}));

describe("legalPolicyDocumentAttach", () => {
  it("monta URLs de upload e geração com política", () => {
    const row = { policyId: 2, code: "DOC-01", title: "Privacidade" };
    expect(legalPolicyUploadHref(row)).toBe(
      "/gestao/secretaria/documentos/novo?politicaAceiteId=2&codigoPolitica=DOC-01&tituloPolitica=Privacidade",
    );
    expect(legalPolicyFromTemplateHref(row)).toContain("politicaAceiteId=2");
    expect(legalPolicyFromTemplateHref(row)).toContain("visibilidade=public_legal");
  });

  it("interpreta query de retorno do fluxo", () => {
    const params = new URLSearchParams(
      "politicaAceiteId=3&codigoPolitica=doc-03&tituloPolitica=Termos",
    );
    expect(parseLegalPolicyAttachFromSearchParams(params)).toEqual({
      policyId: 3,
      code: "DOC-03",
      title: "Termos",
    });
  });

  it("finaliza vínculo na API", async () => {
    const { patchDocumentPublicationFields } = await import("@/domains/documents/api");
    const { updateLegalAcceptancePolicy } = await import("./api");
    await finalizeLegalPolicyDocumentLink(99, { policyId: 1, code: "DOC-03" });
    expect(patchDocumentPublicationFields).toHaveBeenCalledWith(99, {
      visibility: "public_legal",
      documentCode: "DOC-03",
    });
    expect(updateLegalAcceptancePolicy).toHaveBeenCalledWith(1, {
      documentId: 99,
      portalPath: "/termos",
    });
  });
});