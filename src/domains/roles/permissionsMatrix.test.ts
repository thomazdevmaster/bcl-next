import { describe, expect, it } from "vitest";

import { buildRolesCatalog } from "@/core/auth/rolesCatalog";

import {
  buildPermissionMatrixSections,
  hasPermission,
  permissionKey,
  togglePermission,
} from "./permissionsMatrix";
import type { RolesCatalogGroup } from "./types";

describe("permissionsMatrix", () => {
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
