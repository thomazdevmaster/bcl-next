import { describe, expect, it } from "vitest";

import { sanitizePublicDocumentHtml } from "./documentPublicHtml";

describe("sanitizePublicDocumentHtml", () => {
  it("remove script e mantém parágrafos", () => {
    expect(
      sanitizePublicDocumentHtml('<p>Ok</p><script>alert(1)</script>'),
    ).toBe("<p>Ok</p>");
  });

  it("preserva links seguros", () => {
    expect(
      sanitizePublicDocumentHtml('<a href="https://exemplo.org">Link</a>'),
    ).toContain('href="https://exemplo.org"');
  });

  it("mostra só o texto visível e completa domínio sem protocolo", () => {
    const html = sanitizePublicDocumentHtml(
      '<a href="google.com">clique aqui</a>',
    );
    expect(html).toContain('href="https://google.com"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain(">clique aqui</a>");
    expect(html).not.toContain(">https://google.com<");
  });

  it("remove endereço perigoso e preserva caminho interno", () => {
    expect(
      sanitizePublicDocumentHtml(
        '<a href="javascript:alert(1)">clique aqui</a>',
      ),
    ).toBe("<a>clique aqui</a>");
    expect(
      sanitizePublicDocumentHtml('<a href="/privacidade">Privacidade</a>'),
    ).toContain('href="/privacidade"');
  });
});