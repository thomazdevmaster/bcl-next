import { describe, expect, it } from "vitest";

import { resolveGestaoPathAccess } from "./gestaoPathAccess";

describe("gestaoPathAccess associates", () => {
  it("allowsSecretarioOnAssociadosManagement", () => {
    expect(
      resolveGestaoPathAccess("/gestao/associados", ["secretario"]).allowed,
    ).toBe(true);
  });

  it("gatesGamesManagementAndAgendaOnTheirViewPermissions", () => {
    expect(
      resolveGestaoPathAccess("/gestao/jogos", ["aluno"], ["games:read"]).allowed,
    ).toBe(false);
    expect(
      resolveGestaoPathAccess("/gestao/jogos", ["maestro"], ["games_catalog:read"])
        .allowed,
    ).toBe(true);
    expect(
      resolveGestaoPathAccess("/gestao/agenda", ["aluno"], []).allowed,
    ).toBe(false);
    expect(
      resolveGestaoPathAccess("/gestao/agenda", ["aluno"], ["presentations:read"])
        .allowed,
    ).toBe(true);
    expect(
      resolveGestaoPathAccess("/gestao/notificacao", ["secretario"], [
        "notifications:create",
      ]).allowed,
    ).toBe(false);
    expect(
      resolveGestaoPathAccess("/gestao/notificacao", ["secretario"], [
        "notifications:read",
      ]).allowed,
    ).toBe(true);
  });

  it("deniesSocioOnAssociadosManagement", () => {
    expect(
      resolveGestaoPathAccess("/gestao/associados", ["socio", "amigos"]).allowed,
    ).toBe(false);
  });
});
