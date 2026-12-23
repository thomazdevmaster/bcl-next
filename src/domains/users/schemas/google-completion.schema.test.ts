import { describe, expect, it } from "vitest";

import { googleCompletionSchema } from "./google-completion.schema";

const validCompletion = {
  username: "ana.lima",
  birthDate: "1990-02-10",
  phone: "(35) 99999-0000",
  cpf: "",
  rg: "",
  postalCode: "37240-000",
  street: "Rua A",
  addressNumber: "10",
  complement: "",
  unit: "",
  neighborhood: "Centro",
  city: "Luminárias",
  state: "MG" as const,
};

describe("googleCompletionSchema postalCode", () => {
  it("acceptsHyphenatedCep", () => {
    expect(googleCompletionSchema.safeParse(validCompletion).success).toBe(true);
  });

  it("acceptsDigitsOnlyCep", () => {
    expect(
      googleCompletionSchema.safeParse({
        ...validCompletion,
        postalCode: "37240000",
      }).success,
    ).toBe(true);
  });

  it("acceptsMinorBirthDate", () => {
    expect(
      googleCompletionSchema.safeParse({
        ...validCompletion,
        birthDate: "2014-03-20",
      }).success,
    ).toBe(true);
  });

  it("rejectsIncompleteCep", () => {
    expect(
      googleCompletionSchema.safeParse({
        ...validCompletion,
        postalCode: "37240",
      }).success,
    ).toBe(false);
  });
});
