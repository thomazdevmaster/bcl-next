import { describe, expect, it } from "vitest";

import { resolveGestaoPathAccess } from "./gestaoPathAccess";

describe("gestaoPathAccess associates", () => {
  it("allowsSecretarioOnAssociadosManagement", () => {
    expect(
      resolveGestaoPathAccess("/gestao/associados", ["secretario"]).allowed,
    ).toBe(true);
  });

  it("allowsSignupApproverOnAssociadosWithoutAssociatesWrite", () => {
    expect(
      resolveGestaoPathAccess("/gestao/associados", ["maestro"], ["users:approve"])
        .allowed,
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
      resolveGestaoPathAccess("/gestao/secretaria/agenda-interna", ["aluno"], [])
        .allowed,
    ).toBe(false);
    expect(
      resolveGestaoPathAccess("/gestao/secretaria/agenda-interna", [
        "secretario",
      ], ["internal_agenda:read"]).allowed,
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

  it("allowsMatriculasSecretariaWithEnrollmentsRead", () => {
    expect(
      resolveGestaoPathAccess("/gestao/secretaria/matriculas", ["secretario"])
        .allowed,
    ).toBe(true);
    expect(
      resolveGestaoPathAccess("/gestao/secretaria/matriculas", ["aluno"]).allowed,
    ).toBe(false);
    expect(
      resolveGestaoPathAccess("/gestao/secretaria/matriculas/nova", [
        "secretario",
      ]).allowed,
    ).toBe(true);
    expect(
      resolveGestaoPathAccess("/gestao/secretaria/matriculas/12", ["secretario"])
        .allowed,
    ).toBe(true);
    expect(
      resolveGestaoPathAccess("/gestao/secretaria/matriculas/12", ["aluno"])
        .allowed,
    ).toBe(false);
  });

  it("allowsDocumentosSecretariaWithDocumentsRead", () => {
    expect(
      resolveGestaoPathAccess("/gestao/secretaria/documentos", ["secretario"])
        .allowed,
    ).toBe(true);
    expect(
      resolveGestaoPathAccess("/gestao/secretaria/documentos", ["aluno"]).allowed,
    ).toBe(false);
  });

  it("gatesDocumentCreateAndEditRoutesOnWritePermissions", () => {
    expect(
      resolveGestaoPathAccess("/gestao/secretaria/documentos/novo", [
        "secretario",
      ]).allowed,
    ).toBe(true);
    expect(
      resolveGestaoPathAccess("/gestao/secretaria/documentos/novo", ["aluno"], [
        "documents:read",
      ]).allowed,
    ).toBe(false);
    expect(
      resolveGestaoPathAccess("/gestao/secretaria/documentos/42/editar", [
        "secretario",
      ]).allowed,
    ).toBe(true);
    expect(
      resolveGestaoPathAccess(
        "/gestao/secretaria/documentos/templates/novo",
        ["secretario"],
      ).allowed,
    ).toBe(true);
    expect(
      resolveGestaoPathAccess(
        "/gestao/secretaria/documentos/templates/3",
        ["aluno"],
        ["document_templates:read"],
      ).allowed,
    ).toBe(false);
  });

  it("allowsInternalAgendaForSecretario", () => {
    expect(
      resolveGestaoPathAccess("/gestao/secretaria/agenda-interna", [
        "secretario",
      ]).allowed,
    ).toBe(true);
    expect(
      resolveGestaoPathAccess("/gestao/secretaria/agenda-interna/42", [
        "secretario",
      ]).allowed,
    ).toBe(true);
    expect(
      resolveGestaoPathAccess("/gestao/secretaria/agenda-interna", ["aluno"])
        .allowed,
    ).toBe(false);
    expect(
      resolveGestaoPathAccess("/gestao/secretaria/agenda-interna/42", ["aluno"])
        .allowed,
    ).toBe(false);
  });

  it("allowsMaestroReadOnlyOnInternalAgenda", () => {
    expect(
      resolveGestaoPathAccess("/gestao/secretaria/agenda-interna", ["maestro"])
        .allowed,
    ).toBe(true);
  });

  it("allowsWhatsAppSecretariaWithWhatsappRead", () => {
    expect(
      resolveGestaoPathAccess("/gestao/secretaria/whatsapp", ["secretario"])
        .allowed,
    ).toBe(true);
    expect(
      resolveGestaoPathAccess("/gestao/secretaria/whatsapp", ["aluno"]).allowed,
    ).toBe(false);
  });

  it("deniesSocioOnAssociadosManagement", () => {
    expect(
      resolveGestaoPathAccess("/gestao/associados", ["socio", "amigos"]).allowed,
    ).toBe(false);
  });
});
