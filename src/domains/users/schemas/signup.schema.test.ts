import { describe, expect, it } from "vitest";

import { isPersonUnderage } from "@/domains/people/types";

import { buildSignupSchema } from "./signup.schema";

const validBase = {
  fullName: "Maria Silva",
  email: "maria@example.com",
  phone: "(11) 98888-7777",
  birthDate: "1990-05-10",
  postalCode: "01310-100",
  street: "Av Paulista",
  addressNumber: "1000",
  complement: "",
  unit: "",
  neighborhood: "Bela Vista",
  city: "São Paulo",
  state: "SP" as const,
  username: "",
  password: "senha1234",
  confirmPassword: "senha1234",
  legalAcceptances: { "DOC-01": true, "DOC-03": true },
};

describe("buildSignupSchema", () => {
  it("aceita menor de idade no cadastro público", () => {
    const schema = buildSignupSchema(["DOC-01", "DOC-03"]);
    const minorDate = "2015-06-01";
    expect(isPersonUnderage(minorDate)).toBe(true);
    expect(schema.safeParse({ ...validBase, birthDate: minorDate }).success).toBe(
      true,
    );
  });

  it("exige endereço completo no cadastro público", () => {
    const schema = buildSignupSchema(["DOC-01", "DOC-03"]);
    expect(schema.safeParse(validBase).success).toBe(true);
    expect(
      schema.safeParse({ ...validBase, street: "" }).success,
    ).toBe(false);
  });
});