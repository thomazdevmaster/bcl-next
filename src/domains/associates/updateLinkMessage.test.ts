import { describe, expect, it } from "vitest";

import {
  buildAssociateUpdateLinkMessage,
  buildAssociateUpdateWhatsAppUrl,
  formatAssociateUpdateDeadline,
  whatsAppDigitsForAssociate,
} from "./updateLinkMessage";

describe("formatAssociateUpdateDeadline", () => {
  it("formata data e hora em pt-BR com às", () => {
    const formatted = formatAssociateUpdateDeadline("2026-12-10T15:30:00.000Z");
    expect(formatted).toMatch(/10\/12\/2026 às \d{2}:\d{2}/);
  });
});

describe("buildAssociateUpdateLinkMessage", () => {
  it("monta o texto acordado com nome, prazo e link", () => {
    const message = buildAssociateUpdateLinkMessage({
      firstName: "Maria",
      deadlineIso: "2026-12-10T15:30:00.000Z",
      url: "https://www.bandacarmelitana.org/associado/atualizar/tok",
    });

    expect(message).toContain("Olá, Maria!");
    expect(message).toContain("Escola Luminense de Música / Banda Carmelitana");
    expect(message).toContain("você tem até");
    expect(message).toContain(
      "https://www.bandacarmelitana.org/associado/atualizar/tok",
    );
    expect(message).toContain("*Secretaria da Escola Luminarense de Música*");
  });
});

describe("buildAssociateUpdateWhatsAppUrl", () => {
  it("monta wa.me com DDI 55 para celular brasileiro", () => {
    const message = "Olá!";
    const url = buildAssociateUpdateWhatsAppUrl("(35) 99999-8888", message);
    expect(url).toBe(`https://wa.me/5535999998888?text=${encodeURIComponent(message)}`);
  });

  it("retorna null sem telefone válido", () => {
    expect(buildAssociateUpdateWhatsAppUrl("", "x")).toBeNull();
    expect(buildAssociateUpdateWhatsAppUrl("123", "x")).toBeNull();
  });
});

describe("whatsAppDigitsForAssociate", () => {
  it("preserva número que já inclui 55", () => {
    expect(whatsAppDigitsForAssociate("5535999998888")).toBe("5535999998888");
  });
});