import { describe, expect, it } from "vitest";

import {
  createPermissionsSchema,
  permissionsSchema,
} from "./permissions.schema";

describe("permissionsSchema", () => {
  it("acceptsBuiltInRolesIncludingSocioAndSecretario", () => {
    expect(
      permissionsSchema.safeParse({
        roles: ["amigos", "aluno", "socio", "secretario", "maestro"],
      }).success,
    ).toBe(true);
  });

  it("rejectsUnknownRoleCodesAgainstAllowedList", () => {
    const schema = createPermissionsSchema(["amigos", "aluno"]);
    const parsed = schema.safeParse({ roles: ["amigos", "socio"] });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(parsed.error.issues[0]?.message).toBe(
        "Selecione apenas papéis disponíveis.",
      );
    }
  });
});
