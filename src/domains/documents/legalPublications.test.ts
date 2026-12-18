import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

const PUBLICATIONS_DIR = join(
  process.cwd(),
  "docs/privacidade/publicacoes",
);

const PUBLICATION_FILES = [
  "DOC-01-privacidade.body.html",
  "DOC-02-menores.body.html",
  "DOC-03-termos.body.html",
  "DOC-07-conduta.body.html",
  "DOC-08-cookies.body.html",
  "DOC-09-retencao.body.html",
] as const;

function readPublication(name: (typeof PUBLICATION_FILES)[number]): string {
  return readFileSync(join(PUBLICATIONS_DIR, name), "utf8");
}

describe("documentos legais para publicação (WhatsApp / LGPD)", () => {
  it("inclui todos os corpos HTML esperados", () => {
    for (const file of PUBLICATION_FILES) {
      const body = readPublication(file);
      expect(body.length).toBeGreaterThan(200);
    }
  });

  it("DOC-01 não mantém placeholders antigos e cita WhatsApp", () => {
    const body = readPublication("DOC-01-privacidade.body.html");
    expect(body).toContain("9888-7088");
    expect(body).toContain("Meta Platforms");
    expect(body).not.toContain("[LINK/ANEXO]");
    expect(body).not.toContain("[E-MAIL DE PRIVACIDADE]");
    expect(body).toContain("/privacidade/solicitacoes");
  });

  it("DOC-09 define retenção de webhook WhatsApp", () => {
    const body = readPublication("DOC-09-retencao.body.html");
    expect(body).toContain("whatsapp_webhook_events");
    expect(body).toContain("24 meses");
  });
});