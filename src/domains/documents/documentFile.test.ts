import { describe, expect, it } from "vitest";

import { documentFileKind } from "./documentFile";
import {
  documentFileExtension,
  documentFileTypeLabel,
} from "./documentFileExtension";

describe("documentFileKind", () => {
  it("identifica PDF por tipo ou extensão", () => {
    expect(documentFileKind("ata.pdf", null)).toBe("pdf");
    expect(documentFileKind("doc", "application/pdf")).toBe("pdf");
  });

  it("identifica imagens", () => {
    expect(documentFileKind("foto.PNG", null)).toBe("image");
    expect(documentFileKind("x", "image/jpeg")).toBe("image");
  });

  it("classifica demais formatos como other", () => {
    expect(documentFileKind("contrato.docx", null)).toBe("other");
    expect(documentFileKind(null, "application/octet-stream")).toBe("other");
  });
});

describe("documentFileExtension", () => {
  it("extrai extensão do nome do arquivo", () => {
    expect(
      documentFileExtension({ hasFile: true, originalFilename: "ata.PDF" }),
    ).toBe("pdf");
    expect(documentFileTypeLabel({ hasFile: true, originalFilename: "x.docx" })).toBe(
      "DOCX",
    );
  });

  it("retorna travessão sem arquivo", () => {
    expect(documentFileTypeLabel({ hasFile: false, originalFilename: null })).toBe(
      "—",
    );
  });
});