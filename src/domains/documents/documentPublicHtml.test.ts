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
});