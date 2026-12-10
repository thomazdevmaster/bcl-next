import { describe, expect, it } from "vitest";

import { DOMAINS } from "@/domains/catalog";

import { getAuthenticatedNavGroups, getManagementNav, titleForPath } from "./menus";

describe("menu sem o módulo de estudo", () => {
  it("mostra o playground e não oferece /study para quem pode treinar", () => {
    const groups = getAuthenticatedNavGroups(["aluno"]);
    const hrefs = groups.flatMap((group) => [
      ...group.items.map((item) => item.href),
      ...(group.leadingItems ?? []).map((item) => item.href),
    ]);

    expect(hrefs).toContain("/minhas-pendencias");
    expect(hrefs).toContain("/score_playground");
    expect(hrefs).not.toContain("/study");
    expect(getManagementNav(["musico"]).some((item) => item.href === "/study")).toBe(false);
  });

  it("nomeia o endereço antigo com o playground, que é para onde ele redireciona", () => {
    expect(titleForPath("/study/8")).toBe("Score playground");
    expect(titleForPath("/score_playground")).toBe("Score playground");
  });
});

describe("Agenda management navigation", () => {
  it("managementMenuLabelsPresentationDomainAsAgenda", () => {
    const presentationDomain = DOMAINS.find(
      (domain) => domain.id === "presentations",
    );
    expect(presentationDomain).toMatchObject({
      label: "Agenda",
      path: "/gestao/agenda",
    });
  });

  it("doesNotShowLegacyGestaoAgendaMenuItem", () => {
    const menu = getManagementNav(["maestro"]);
    expect(menu.some((item) => item.href === "/gestao/agenda")).toBe(false);
    expect(menu.some((item) => item.label === "Tipos de evento")).toBe(false);
  });
});

describe("Associados navigation", () => {
  it("registersAssociatesDomainAndManagementMenu", () => {
    expect(DOMAINS.find((domain) => domain.id === "associates")).toMatchObject({
      label: "Associados",
      path: "/gestao/associados",
      apiResource: "associates",
    });
    expect(getManagementNav(["secretario"])).toContainEqual(
      expect.objectContaining({ href: "/gestao/associados", label: "Associados" }),
    );
  });

  it("showsGamesManagementAndAgendaOnlyWhenTheRoleCanViewThem", () => {
    expect(
      getManagementNav(["aluno"]).some((item) => item.href === "/gestao/jogos"),
    ).toBe(false);
    expect(
      getManagementNav(["aluno"], ["games:read"]).some(
        (item) => item.href === "/gestao/jogos" || item.href === "/gestao/agenda",
      ),
    ).toBe(false);
    expect(getManagementNav(["maestro"]).map((item) => item.href)).toEqual(
      expect.arrayContaining(["/gestao/jogos"]),
    );
    expect(
      getManagementNav(["maestro"]).some((item) => item.href === "/gestao/agenda"),
    ).toBe(false);
    expect(
      getAuthenticatedNavGroups(["aluno"], ["portal:read"]).flatMap((group) =>
        group.items.map((item) => item.href),
      ),
    ).not.toContain("/jogos");
    expect(
      getAuthenticatedNavGroups(["aluno"], ["games:read"]).flatMap((group) =>
        group.items.map((item) => item.href),
      ),
    ).toContain("/jogos");
  });

  it("keepsMyAreaItemsOutOfGestaoSidebar", () => {
    const groups = getAuthenticatedNavGroups(["maestro"]);
    const management = groups.find((group) => group.id === "management");
    const gestaoHrefs = [
      ...(management?.leadingItems ?? []).map((item) => item.href),
      ...(management?.trailingItems ?? []).map((item) => item.href),
      ...(management?.subsections?.flatMap((section) =>
        section.items.map((item) => item.href),
      ) ?? []),
    ];
    expect(gestaoHrefs).not.toContain("/minhas-pendencias");
    expect(gestaoHrefs).not.toContain("/score_playground");
    const myArea = groups.find((group) => group.id === "logged");
    expect(myArea?.items.map((item) => item.href)).toContain("/minhas-pendencias");
  });

  it("showsSecretariaDocumentsWhenRoleHasDocumentsRead", () => {
    const groups = getAuthenticatedNavGroups(["secretario"]);
    const management = groups.find((group) => group.id === "management");
    expect(management?.subsections?.[0]).toMatchObject({
      id: "secretaria",
      label: "Secretaria",
    });
    expect(management?.subsections?.[0]?.items).toContainEqual(
      expect.objectContaining({
        href: "/gestao/secretaria/documentos",
        label: "Documentos e arquivos",
      }),
    );
    expect(
      getManagementNav(["aluno"]).some(
        (item) => item.href === "/gestao/secretaria/documentos",
      ),
    ).toBe(false);
    expect(management?.subsections?.[0]?.items).toContainEqual(
      expect.objectContaining({
        href: "/gestao/secretaria/agenda-interna",
        label: "Agenda e eventos",
      }),
    );
  });

  it("hidesAssociatesManagementFromSocioAndAmigos", () => {
    expect(
      getManagementNav(["socio", "amigos"]).some(
        (item) => item.href === "/gestao/associados",
      ),
    ).toBe(false);
    expect(
      getManagementNav(["aluno", "musico"]).some(
        (item) => item.href === "/gestao/associados",
      ),
    ).toBe(false);
  });
});
