import { describe, expect, it } from "vitest";

import { isLegalPolicyDocumentPublished } from "./legalPolicyDocumentStatus";

describe("isLegalPolicyDocumentPublished", () => {
  it("considera rascunho quando versão é portal-checkbox", () => {
    expect(
      isLegalPolicyDocumentPublished({
        documentId: 1,
        publishedVersionCode: "portal-checkbox",
      }),
    ).toBe(false);
  });

  it("considera publicado com versão real", () => {
    expect(
      isLegalPolicyDocumentPublished({
        documentId: 1,
        publishedVersionCode: "V2026.01",
      }),
    ).toBe(true);
  });
});