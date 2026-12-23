import { describe, expect, it } from "vitest";

import { associateRegistrationUserStepSchema } from "./registration-user.schema";

describe("associateRegistrationUserStepSchema", () => {
  it("exige senha e confirmação", () => {
    const result = associateRegistrationUserStepSchema.safeParse({
      username: "",
      password: "12345678",
      confirmPassword: "12345678",
      roles: ["socio", "amigos"],
    });
    expect(result.success).toBe(true);
  });

  it("rejeita confirmação diferente", () => {
    const result = associateRegistrationUserStepSchema.safeParse({
      username: "",
      password: "12345678",
      confirmPassword: "87654321",
      roles: ["socio", "amigos"],
    });
    expect(result.success).toBe(false);
  });
});