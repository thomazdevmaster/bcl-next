import { describe, expect, it } from "vitest";

import { filterPermissionsForActiveRoles } from "@/core/auth/activeRoles";
import { can } from "@/core/auth/permissions";

describe("permissões do papel", () => {
  it("administratorCanDoEverythingEvenWithEmptyStoredList", () => {
    expect(can(["admin"], "polls", "delete", [])).toBe(true);
    expect(can(["admin"], "documents", "create", [])).toBe(true);
    expect(can(["admin"], "users", "approve", [])).toBe(true);
    expect(can(["admin"], "enrollment_documents", "delete", [])).toBe(true);
    expect(can(["admin"], "roles" as never, "read" as never, [])).toBe(true);
  });

  it("usesTheStoredListAndDoesNotRestoreTheBuiltInMatrix", () => {
    expect(can(["aluno"], "songs", "read", ["games:read"])).toBe(false);
    expect(can(["aluno"], "games_catalog", "read", ["games:read"])).toBe(false);
    expect(can(["aluno"], "games", "read", ["games:read"])).toBe(true);
    expect(can(["aluno"], "internal_agenda", "read", [])).toBe(false);
    expect(can(["maestro"], "enrollment_documents", "delete", [])).toBe(false);
    expect(
      can(["secretario"], "enrollment_documents", "delete", [
        "enrollment_documents:delete",
      ]),
    ).toBe(true);
  });

  it("letsSecretarioApproveSignupsFromMatrixOrStoredGrant", () => {
    expect(can(["secretario"], "users", "approve")).toBe(true);
    expect(can(["secretario"], "users", "approve", ["users:approve"])).toBe(
      true,
    );
  });

  it("keepsTheMatrixOnlyWhenTheSessionHasNoPermissionList", () => {
    expect(can(["aluno"], "songs", "read")).toBe(true);
    expect(can(["aluno"], "games_catalog", "read")).toBe(false);
    expect(can(["maestro"], "games_catalog", "read")).toBe(true);
  });

  it("keepsAnEmptyGrantWhenTheActiveRoleHasNoPermissions", () => {
    expect(
      filterPermissionsForActiveRoles(
        ["games:read", "songs:read"],
        ["aluno"],
        { aluno: [] },
      ),
    ).toEqual([]);
  });

  it("doesNotDropGrantsThatAreOutsideTheBuiltInMatrix", () => {
    expect(
      filterPermissionsForActiveRoles(
        ["games_catalog:read", "internal_agenda:update"],
        ["aluno"],
        { aluno: ["games_catalog:read"] },
      ),
    ).toEqual(["games_catalog:read"]);
  });
});
