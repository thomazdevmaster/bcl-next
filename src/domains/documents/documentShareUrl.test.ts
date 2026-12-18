import { describe, expect, it } from "vitest";

import {
  buildDocumentModalHostPath,
  buildDocumentShareUrl,
  buildGestaoDocumentViewerPath,
  documentCanShareLink,
  documentSharePath,
  parseDocumentIdFromModalHost,
} from "./documentShareUrl";

describe("documentShareUrl", () => {
  it("monta o caminho interno do documento", () => {
    expect(documentSharePath(42)).toBe("/documentos/42");
  });

  it("gera URL absoluta para compartilhamento", () => {
    const url = buildDocumentShareUrl(15);
    expect(url).toMatch(/\/documentos\/15$/);
    expect(() => new URL(url)).not.toThrow();
  });

  it("monta host da modal na gestão de documentos", () => {
    expect(buildGestaoDocumentViewerPath(57)).toBe(
      "/gestao/secretaria/documentos?aba=documentos&documento=57",
    );
  });

  it("monta host da modal em minhas pendências", () => {
    expect(buildDocumentModalHostPath(9)).toBe(
      "/minhas-pendencias?documento=9",
    );
    expect(buildDocumentModalHostPath(9, "/gestao/secretaria/documentos")).toBe(
      "/minhas-pendencias?documento=9&voltar=%2Fgestao%2Fsecretaria%2Fdocumentos",
    );
  });

  it("valida o id do documento na query da modal", () => {
    expect(parseDocumentIdFromModalHost("12")).toBe(12);
    expect(parseDocumentIdFromModalHost("abc")).toBeNull();
  });

  it("permite copiar link em publicado com arquivo, exceto rascunho ou sem arquivo", () => {
    expect(
      documentCanShareLink({ status: "published", hasFile: true }),
    ).toBe(true);
    expect(
      documentCanShareLink({ status: "awaiting_awareness", hasFile: true }),
    ).toBe(true);
    expect(
      documentCanShareLink({ status: "published", hasFile: false }),
    ).toBe(false);
    expect(
      documentCanShareLink({ status: "draft", hasFile: true }),
    ).toBe(false);
  });
});