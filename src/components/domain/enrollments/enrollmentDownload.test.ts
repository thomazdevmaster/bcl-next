import { describe, expect, it } from "vitest";

import { enrollmentDownloadFilename } from "./enrollmentDownload";

describe("enrollmentDownloadFilename", () => {
  it("keepsOriginalFilenameAndAddsPdfWhenMissing", () => {
    expect(enrollmentDownloadFilename("Ficha", undefined, "assinado.png")).toBe(
      "assinado.png",
    );
    expect(enrollmentDownloadFilename("Ficha")).toBe("Ficha.pdf");
    expect(
      enrollmentDownloadFilename("documentos-matricula", "application/zip"),
    ).toBe("documentos-matricula.zip");
  });
});
