import { describe, expect, it } from "vitest";

import { DOMAINS } from "@/domains/catalog";

import {
  PUBLIC_NAV,
  getAuthenticatedNavGroups,
  getManagementNav,
  titleForPath,
} from "./menus";

describe("menu sem o módulo de estudo", () => {
  it("mostra Estudar e não oferece /study para quem pode treinar", () => {
    const groups = getAuthenticatedNavGroups(["aluno"]);
    const hrefs = groups.flatMap((group) => group.items.map((item) => item.href));

    expect(hrefs).toContain("/minhas-pendencias");
    expect(hrefs).toContain("/score_playground");
    expect(hrefs).not.toContain("/study");
    expect(getManagementNav(["musico"]).some((item) => item.href === "/study")).toBe(
      false,
    );
  });

  it("nomeia o endereço antigo com Estudar", () => {
    expect(titleForPath("/study/8")).toBe("Estudar");
    expect(titleForPath("/score_playground")).toBe("Estudar");
  });
});

describe("menu público", () => {
  it("ordena início, agenda, blog, sobre e história sem associados", () => {
    expect(PUBLIC_NAV.map((item) => item.href)).toEqual([
      "/",
      "/agenda",
      "/blog",
      "/communityStories",
      "/transparencia",
      "/sobre",
      "/historia",
    ]);
    expect(PUBLIC_NAV.some((item) => item.href === "/associados")).toBe(false);
  });

  it("nomeia relatos da comunidade e nossa história no menu", () => {
    expect(
      PUBLIC_NAV.find((item) => item.href === "/communityStories")?.label,
    ).toBe("Relatos da comunidade");
    expect(PUBLIC_NAV.find((item) => item.href === "/historia")?.label).toBe(
      "Nossa história",
    );
  });
});

describe("Agenda management navigation", () => {
  it("registra agenda interna na secretaria", () => {
    const agendaDomain = DOMAINS.find(
      (domain) => domain.id === "internal_agenda",
    );
    expect(agendaDomain).toMatchObject({
      path: "/gestao/secretaria/agenda-interna",
    });
    expect(
      getManagementNav(["secretario"]).some(
        (item) => item.href === "/gestao/secretaria/agenda-interna",
      ),
    ).toBe(true);
  });
});

describe("Associados navigation", () => {
  it("registersAssociatesDomainAndSecretariaMenu", () => {
    expect(DOMAINS.find((domain) => domain.id === "associates")).toMatchObject({
      label: "Associados",
      path: "/gestao/associados",
      apiResource: "associates",
    });
    const secretaria = getAuthenticatedNavGroups(["secretario"]).find(
      (group) => group.id === "secretaria",
    );
    expect(secretaria?.items).toContainEqual(
      expect.objectContaining({ href: "/gestao/associados", label: "Associados" }),
    );
  });

  it("showsGamesManagementOnlyInGestaoGroup", () => {
    expect(
      getManagementNav(["aluno"]).some((item) => item.href === "/gestao/jogos"),
    ).toBe(false);
    expect(
      getManagementNav(["aluno"], ["games:read"]).some(
        (item) => item.href === "/gestao/jogos",
      ),
    ).toBe(false);
    const gestao = getAuthenticatedNavGroups(["maestro"]).find(
      (group) => group.id === "gestao",
    );
    expect(gestao?.items.map((item) => item.href)).toEqual(
      expect.arrayContaining(["/gestao/jogos"]),
    );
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
    const gestaoHrefs = groups.flatMap((group) =>
      group.id === "secretaria" || group.id === "gestao"
        ? group.items.map((item) => item.href)
        : [],
    );
    expect(gestaoHrefs).not.toContain("/minhas-pendencias");
    expect(gestaoHrefs).not.toContain("/score_playground");
    const myArea = groups.find((group) => group.id === "logged");
    expect(myArea?.items.map((item) => item.href)).toContain("/minhas-pendencias");
    expect(myArea?.items.map((item) => item.href)).not.toContain(
      "/meus-dependentes",
    );
  });

  it("showsSecretariaSectionInFixedOrder", () => {
    const secretaria = getAuthenticatedNavGroups(["secretario"]).find(
      (group) => group.id === "secretaria",
    );
    expect(secretaria).toMatchObject({
      label: "Secretaria",
      collapsible: true,
    });
    expect(secretaria?.items).toContainEqual(
      expect.objectContaining({
        href: "/gestao/secretaria/documentos",
        label: "Documentos e arquivos",
      }),
    );
    expect(secretaria?.items).toContainEqual(
      expect.objectContaining({
        href: "/gestao/secretaria/agenda-interna",
        label: "Agenda e eventos",
      }),
    );
    expect(secretaria?.items).toContainEqual(
      expect.objectContaining({
        href: "/gestao/secretaria/matriculas",
        label: "Matrículas",
      }),
    );
    const hrefs = secretaria?.items.map((item) => item.href) ?? [];
    expect(hrefs.indexOf("/gestao/secretaria/agenda-interna")).toBeLessThan(
      hrefs.indexOf("/gestao/secretaria/documentos"),
    );
    expect(secretaria?.items).toContainEqual(
      expect.objectContaining({
        href: "/gestao/secretaria/whatsapp",
        label: "WhatsApp",
      }),
    );
    expect(secretaria?.items).toContainEqual(
      expect.objectContaining({
        href: "/gestao/communityStories",
        label: "Relatos da comunidade",
      }),
    );
    expect(titleForPath("/gestao/secretaria/whatsapp")).toBe("WhatsApp");
    expect(
      getManagementNav(["aluno"]).some(
        (item) => item.href === "/gestao/secretaria/documentos",
      ),
    ).toBe(false);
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