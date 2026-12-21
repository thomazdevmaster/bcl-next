import { describe, expect, it } from "vitest";

import { buildRolesCatalog } from "@/core/auth/rolesCatalog";

import {
  buildPermissionMatrixSections,
  buildPermissionWorkspaceGroups,
  hasPermission,
  permissionKey,
  setResourceAccess,
  sanitizeRolePermissions,
  togglePermission,
} from "./permissionsMatrix";
import type { RolesCatalogGroup } from "./types";

describe("permissionsMatrix", () => {
  it("stripsPermissionsOutsideCatalogOnSanitize", () => {
    const catalog = buildRolesCatalog();
    expect(
      sanitizeRolePermissions(
        ["associates:read", "associates:create", "people:create"],
        catalog,
      ),
    ).toEqual(["associates:read"]);
  });

  it("buildsPermissionKeysAndToggles", () => {
    expect(permissionKey("songs", "read")).toBe("songs:read");
    expect(hasPermission(["songs:read"], "songs", "read")).toBe(true);
    expect(togglePermission(["songs:read"], "songs", "create")).toEqual([
      "songs:read",
      "songs:create",
    ]);
    expect(togglePermission(["songs:read", "songs:create"], "songs", "read")).toEqual([
      "songs:create",
    ]);
    expect(
      setResourceAccess(["users:read", "users:create", "portal:read"], "users", false),
    ).toEqual(["portal:read"]);
    expect(setResourceAccess(["portal:read"], "users", true)).toEqual([
      "portal:read",
      "users:read",
    ]);
  });

  it("buildsWorkspaceGroupsMergingScreenAndEntityActions", () => {
    const groups = buildPermissionWorkspaceGroups(buildRolesCatalog());
    expect(groups.map((group) => group.id)).toEqual([
      "secretaria",
      "minha_area",
      "gestao",
    ]);

    const secretaria = groups.find((group) => group.id === "secretaria");
    const associates = secretaria?.cards.find(
      (card) => card.resource === "associates",
    );
    expect(associates?.hasAccessToggle).toBe(true);
    expect(associates?.actions.map((action) => action.action)).toEqual(
      expect.arrayContaining(["update", "delete", "manage_links"]),
    );
    expect(associates?.actions.some((action) => action.action === "create")).toBe(
      false,
    );

    const registration = secretaria?.cards.find(
      (card) => card.resource === "associate_registrations",
    );
    expect(registration?.hasAccessToggle).toBe(true);
    expect(registration?.actions.map((action) => action.action)).toEqual(
      expect.arrayContaining(["create", "update", "delete"]),
    );

    expect(groups.some((group) => group.id === "outros")).toBe(false);
    expect(
      associates?.actions.find((action) => action.action === "manage_links")?.label,
    ).toBe("Gerar e revogar links");

    const gestao = groups.find((group) => group.id === "gestao");
    expect(gestao?.cards.some((card) => card.resource === "users")).toBe(true);
    expect(gestao?.cards.some((card) => card.resource === "portal")).toBe(true);

    const polls = secretaria?.cards.find((card) => card.resource === "polls");
    expect(polls?.hasAccessToggle).toBe(true);
    expect(polls?.actions.map((action) => action.action)).toEqual(
      expect.arrayContaining(["create", "update", "delete"]),
    );

    const workspaceResources = new Set(
      groups.flatMap((group) => group.cards.map((card) => card.resource)),
    );
    for (const resource of [
      "documents",
      "polls",
      "internal_agenda",
      "enrollment_documents",
      "associate_registrations",
      "whatsapp",
      "users",
      "songs",
      "notifications",
    ]) {
      expect(workspaceResources.has(resource)).toBe(true);
    }
  });

  it("placesUnknownCatalogResourcesInOutrosGroup", () => {
    const groups = buildPermissionWorkspaceGroups([
      {
        id: "screens",
        label: "Telas",
        resources: [
          {
            resource: "future_module",
            label: "Módulo futuro",
            hint: "Cadastrado na API.",
            actions: [{ action: "read", label: "Ver" }],
          },
        ],
      },
      {
        id: "entities",
        label: "Entidades",
        resources: [
          {
            resource: "future_module",
            label: "Módulo futuro",
            hint: "CRUD.",
            actions: [
              { action: "create", label: "Criar" },
              { action: "update", label: "Editar" },
            ],
          },
        ],
      },
    ]);
    expect(groups.map((group) => group.id)).toEqual(["outros"]);
    expect(groups[0].cards[0]?.resource).toBe("future_module");
    expect(groups[0].cards[0]?.hasAccessToggle).toBe(true);
    expect(groups[0].cards[0]?.actions.map((action) => action.action)).toEqual([
      "create",
      "update",
    ]);
  });

  it("buildsScreensAndEntitiesSectionsFromLocalCatalog", () => {
    const sections = buildPermissionMatrixSections(buildRolesCatalog());
    expect(sections.map((section) => section.id)).toEqual(["screens", "entities"]);

    const screens = sections[0];
    expect(screens.rows.some((row) => row.resource === "portal")).toBe(true);
    expect(screens.rows.some((row) => row.resource === "study")).toBe(true);
    expect(screens.columns.some((column) => column.action === "read")).toBe(true);

    const entities = sections[1];
    expect(entities.rows.some((row) => row.resource === "users")).toBe(true);
    expect(entities.columns.map((column) => column.action)).toContain("create");
    expect(entities.columns.map((column) => column.action)).toContain("delete");

    const usersRow = entities.rows.find((row) => row.resource === "users");
    expect(usersRow?.actions.has("approve")).toBe(true);
    expect(usersRow?.actions.has("manage_links")).toBe(false);

    const screenIds = screens.rows.map((row) => row.resource);
    expect(screenIds).toEqual(
      expect.arrayContaining([
        "portal",
        "study",
        "games",
        "games_catalog",
        "songs",
        "media",
        "users",
        "people",
        "associates",
        "board",
        "patrimony",
        "instruments",
        "internal_agenda",
        "homepage",
        "blogpage",
        "notifications",
        "documents",
        "polls",
      ]),
    );
    expect(screens.rows.find((row) => row.resource === "games_catalog")?.actions.has("read")).toBe(
      true,
    );
    expect(
      screens.rows.find((row) => row.resource === "internal_agenda")?.label,
    ).toBeTruthy();

    const entityIds = entities.rows.map((row) => row.resource);
    expect(entityIds).toEqual(
      expect.arrayContaining([
        "media",
        "users",
        "people",
        "associates",
        "board",
        "songs",
        "patrimony",
        "instruments",
        "internal_agenda",
        "notifications",
        "games",
        "homepage",
        "blogpage",
        "documents",
        "polls",
      ]),
    );
    expect(entities.rows.find((row) => row.resource === "games")?.actions.has("update")).toBe(true);
    expect(
      entities.rows.find((row) => row.resource === "internal_agenda")?.actions.has(
        "delete",
      ),
    ).toBe(true);
  });

  it("buildsSectionsFromApiShapedCatalog", () => {
    const apiCatalog: RolesCatalogGroup[] = [
      {
        id: "screens",
        label: "Telas",
        resources: [
          {
            resource: "portal",
            label: "Portal",
            hint: "Início público.",
            actions: [{ action: "read", label: "Acessar" }],
          },
        ],
      },
      {
        id: "entities",
        label: "Entidades",
        resources: [
          {
            resource: "users",
            label: "Usuários",
            hint: "Contas.",
            actions: [
              { action: "create", label: "Criar" },
              { action: "approve", label: "Autorizar" },
            ],
          },
        ],
      },
    ];

    const sections = buildPermissionMatrixSections(apiCatalog);
    expect(sections.map((section) => section.id)).toEqual(["screens", "entities"]);
    expect(sections[0].rows[0]?.resource).toBe("portal");
    expect(sections[1].rows[0]?.actions.has("approve")).toBe(true);
  });
});
