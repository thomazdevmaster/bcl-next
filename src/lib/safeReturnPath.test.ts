import { describe, expect, it } from "vitest";

import {
  agendaEventBackLink,
  agendaEventDetailPath,
  safeAppReturnPath,
} from "./safeReturnPath";

describe("safeAppReturnPath", () => {
  it("aceita caminhos relativos internos", () => {
    expect(
      safeAppReturnPath("/gestao/secretaria/agenda-interna/8?secao=publicacao"),
    ).toBe("/gestao/secretaria/agenda-interna/8?secao=publicacao");
  });

  it("rejeita URLs absolutas e open redirect", () => {
    expect(safeAppReturnPath("https://evil.example")).toBeNull();
    expect(safeAppReturnPath("//evil.example/path")).toBeNull();
  });
});

describe("agendaEventDetailPath", () => {
  it("inclui voltar na query quando há retorno seguro", () => {
    expect(
      agendaEventDetailPath(
        3,
        "/gestao/secretaria/agenda-interna/8?secao=publicacao",
      ),
    ).toBe(
      "/agenda/3?voltar=%2Fgestao%2Fsecretaria%2Fagenda-interna%2F8%3Fsecao%3Dpublicacao",
    );
  });
});

describe("agendaEventBackLink", () => {
  it("usa gestão quando voltar aponta para /gestao", () => {
    const back = agendaEventBackLink(
      "/gestao/secretaria/agenda-interna/8?secao=publicacao",
    );
    expect(back.href).toContain("/gestao/secretaria/agenda-interna/8");
    expect(back.label).toBe("Voltar à gestão");
  });
});