import { describe, expect, it } from "vitest";

import {
  internalAgendaItemPath,
  internalAgendaTabFromSecaoParam,
  isInternalAgendaViewOnlyMode,
} from "./itemRoutes";

describe("internalAgendaItemPath", () => {
  it("adds secao and visualizar query params", () => {
    expect(
      internalAgendaItemPath(12, { secao: "publicacao", visualizar: true }),
    ).toBe("/gestao/secretaria/agenda-interna/12?secao=publicacao&modo=visualizar");
  });
});

describe("internalAgendaTabFromSecaoParam", () => {
  it("parses known secoes", () => {
    expect(internalAgendaTabFromSecaoParam("participantes")).toBe("participantes");
  });

  it("rejects unknown values", () => {
    expect(internalAgendaTabFromSecaoParam("foo")).toBeNull();
    expect(internalAgendaTabFromSecaoParam(null)).toBeNull();
  });
});

describe("isInternalAgendaViewOnlyMode", () => {
  it("detects modo=visualizar", () => {
    const params = new URLSearchParams("modo=visualizar");
    expect(isInternalAgendaViewOnlyMode(params)).toBe(true);
    expect(isInternalAgendaViewOnlyMode(new URLSearchParams())).toBe(false);
  });
});