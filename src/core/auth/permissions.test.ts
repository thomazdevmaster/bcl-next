import { describe, expect, it } from "vitest";

import { filterPermissionsForActiveRoles } from "@/core/auth/activeRoles";
import { can } from "@/core/auth/permissions";

describe("permissões do papel", () => {
  it("usesTheStoredListAndDoesNotRestoreTheBuiltInMatrix", () => {
    expect(can(["aluno"], "presentations", "read", ["games:read"])).toBe(false);
    expect(can(["aluno"], "games_catalog", "read", ["games:read"])).toBe(false);
    expect(can(["aluno"], "games", "read", ["games:read"])).toBe(true);
    expect(can(["aluno"], "presentations", "read", [])).toBe(false);
  });

  it("keepsTheMatrixOnlyWhenTheSessionHasNoPermissionList", () => {
    expect(can(["aluno"], "presentations", "read")).toBe(true);
    expect(can(["aluno"], "games_catalog", "read")).toBe(false);
    expect(can(["maestro"], "games_catalog", "read")).toBe(true);
  });

  it("keepsAnEmptyGrantWhenTheActiveRoleHasNoPermissions", () => {
    expect(
      filterPermissionsForActiveRoles(
        ["games:read", "presentations:read"],
        ["aluno"],
        { aluno: [] },
      ),
    ).toEqual([]);
  });

  it("doesNotDropGrantsThatAreOutsideTheBuiltInMatrix", () => {
    expect(
      filterPermissionsForActiveRoles(
        ["games_catalog:read", "presentations:update"],
        ["aluno"],
        { aluno: ["games_catalog:read"] },
      ),
    ).toEqual(["games_catalog:read"]);
  });
});
