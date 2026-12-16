import { describe, expect, it } from "vitest";

import { normalizeDocumentHref } from "./documentLink";
import { documentLinkSchema } from "./schemas/documentLink.schema";

describe("normalizeDocumentHref", () => {
  it("completa domínio sem protocolo", () => {
    expect(normalizeDocumentHref("google.com")).toBe("https://google.com");
    expect(normalizeDocumentHref("www.google.com/maps")).toBe(
      "https://www.google.com/maps",
    );
  });

  it("preserva http, https, caminho relativo e e-mail", () => {
    expect(normalizeDocumentHref("https://bandacarmelitana.org")).toBe(
      "https://bandacarmelitana.org",
    );
    expect(normalizeDocumentHref("/privacidade")).toBe("/privacidade");
    expect(normalizeDocumentHref("mailto:contato@bcl.local")).toBe(
      "mailto:contato@bcl.local",
    );
  });

  it("rejeita esquemas perigosos e texto inválido", () => {
    expect(normalizeDocumentHref("javascript:alert(1)")).toBeNull();
    expect(normalizeDocumentHref("data:text/html,oi")).toBeNull();
    expect(normalizeDocumentHref("clique aqui")).toBeNull();
    expect(normalizeDocumentHref("//google.com")).toBeNull();
  });
});

describe("documentLinkSchema", () => {
  it("exige texto visível e endereço válido", () => {
    expect(
      documentLinkSchema.safeParse({ text: "clique aqui", href: "google.com" })
        .success,
    ).toBe(true);
    expect(
      documentLinkSchema.safeParse({ text: "", href: "google.com" }).success,
    ).toBe(false);
    expect(
      documentLinkSchema.safeParse({ text: "clique aqui", href: "javascript:x" })
        .success,
    ).toBe(false);
  });
});
