import { describe, expect, it } from "vitest";

import {
  documentTextOrPlaceholder,
  formatDocumentActor,
  formatDocumentDateTime,
} from "./documentFormat";

describe("documentFormat", () => {
  it("formata data em pt-BR", () => {
    const formatted = formatDocumentDateTime("2026-03-15T14:30:00.000Z");
    expect(formatted).toMatch(/\d{2}\/\d{2}\/\d{4}/);
  });

  it("usa Sistema quando autor ausente", () => {
    expect(formatDocumentActor(null)).toBe("Sistema");
    expect(formatDocumentActor("admin@bcl.local")).toBe("admin@bcl.local");
  });

  it("mostra travessão para texto vazio", () => {
    expect(documentTextOrPlaceholder("  ")).toBe("—");
    expect(documentTextOrPlaceholder("Nota")).toBe("Nota");
  });
});