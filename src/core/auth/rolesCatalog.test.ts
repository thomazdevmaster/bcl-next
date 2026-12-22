import { describe, expect, it } from "vitest";

import { ACTIONS, RESOURCES, can } from "@/core/auth/permissions";

import {
  allPermissionKeys,
  buildRolesCatalog,
  cataloguedResources,
  defaultPermissionsForCode,
  uncataloguedResources,
} from "./rolesCatalog";

describe("rolesCatalog", () => {
  it("coversEveryKnownResourceInThePermissionWorkspace", () => {
    expect(uncataloguedResources()).toEqual([]);
    expect(cataloguedResources().sort()).toEqual([...RESOURCES].sort());

    const groups = buildRolesCatalog();
    const resourceIds = new Set(
      groups.flatMap((group) =>
        group.resources.map((resource) => resource.resource),
      ),
    );
    for (const resource of RESOURCES) {
      expect(resourceIds.has(resource)).toBe(true);
    }
    expect(resourceIds.has("polls")).toBe(true);
  });

  it("includesScreenAndCrudActionsForSecretariaModules", () => {
    const keys = new Set(allPermissionKeys());
    for (const resource of [
      "documents",
      "document_templates",
      "privacy",
      "polls",
      "internal_agenda",
      "enrollments",
      "enrollment_documents",
      "associate_registrations",
    ]) {
      expect(keys.has(`${resource}:read`)).toBe(true);
      expect(keys.has(`${resource}:create`)).toBe(true);
      expect(keys.has(`${resource}:update`)).toBe(true);
      expect(keys.has(`${resource}:delete`)).toBe(true);
    }
    expect(keys.has("associates:read")).toBe(true);
    expect(keys.has("associates:update")).toBe(true);
    expect(keys.has("associates:delete")).toBe(true);
    expect(keys.has("associates:manage_links")).toBe(true);
    expect(keys.has("associates:create")).toBe(false);
    expect(keys.has("pendencies:read")).toBe(true);
    expect(keys.has("whatsapp:read")).toBe(true);
    expect(keys.has("whatsapp:create")).toBe(true);
    expect(keys.has("document_templates:publish")).toBe(true);
  });

  it("givesAdministratorEveryCatalogKeyAndCanBypass", () => {
    const adminKeys = defaultPermissionsForCode("admin");
    expect(adminKeys.sort()).toEqual(allPermissionKeys().sort());

    for (const resource of RESOURCES) {
      for (const action of ACTIONS) {
        expect(can(["admin"], resource, action, [])).toBe(true);
        expect(can(["admin"], resource, action, null)).toBe(true);
      }
    }
  });
});
