import { describe, expect, it } from "vitest";

import { personDetailsSchema } from "./person-details.schema";

const validPersonDetails = {
  fullName: "Ana Lima",
  birthDate: "1990-02-10",
  registeredAt: "",
  cpf: "",
  rg: "",
  maritalStatus: "" as const,
  profession: "",
  photoSource: "" as const,
  photoUrl: "",
  status: "active" as const,
  postalCode: "",
  street: "",
  addressNumber: "",
  complement: "",
  unit: "",
  neighborhood: "",
  city: "",
  state: "" as const,
  phone: "(35) 99999-0000",
  email: "",
};

describe("personDetailsSchema postalCode", () => {
  it("acceptsEmptyOptionalCep", () => {
    expect(personDetailsSchema.safeParse(validPersonDetails).success).toBe(true);
  });

  it("acceptsHyphenatedCep", () => {
    expect(
      personDetailsSchema.safeParse({
        ...validPersonDetails,
        postalCode: "37240-000",
      }).success,
    ).toBe(true);
  });

  it("acceptsDigitsOnlyCep", () => {
    expect(
      personDetailsSchema.safeParse({
        ...validPersonDetails,
        postalCode: "37240000",
      }).success,
    ).toBe(true);
  });

  it("rejectsIncompleteCep", () => {
    const result = personDetailsSchema.safeParse({
      ...validPersonDetails,
      postalCode: "37240",
    });
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.error.issues.map((issue) => issue.message)).toContain(
      "Informe um CEP com 8 dígitos ou no formato 00000-000.",
    );
  });
});
