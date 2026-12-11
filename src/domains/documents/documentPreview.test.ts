import { describe, expect, it } from "vitest";

import { documentPdfPreviewSrc } from "./documentPreview";

describe("documentPdfPreviewSrc", () => {
  it("ajusta visualização do PDF no leitor embutido", () => {
    expect(documentPdfPreviewSrc("blob:abc")).toBe(
      "blob:abc#view=FitH&toolbar=1",
    );
  });
});