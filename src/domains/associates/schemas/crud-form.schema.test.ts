import { describe, expect, it } from "vitest";

import { STRUCTURED_ADDRESS_EMPTY } from "@/domains/people/structuredAddress";

import { associatesCrudFormSchema } from "./crud-form.schema";

const validBase = {
  resource: "associates" as const,
  firstName: "Ana",
  lastName: "Silva",
  birthDate: "",
  registeredAt: "2020-01-15",
  cpf: "",
  rg: "",
  photoUrl: "",
  maritalStatus: "" as const,
  profession: "",
  phone: "(31) 98888-7777",
  email: "",
  address: "",
  ...STRUCTURED_ADDRESS_EMPTY,
  notes: "",
  categoryId: "3",
  status: "active" as const,
  wantsUser: false,
  enrollmentNumber: "",
};

describe("associatesCrudFormSchema", () => {
  it("acceptsValidMinimalPayload", () => {
    expect(associatesCrudFormSchema.safeParse(validBase).success).toBe(true);
  });

  it("rejectsInvalidCpfWhenProvided", () => {
    expect(
      associatesCrudFormSchema.safeParse({
        ...validBase,
        cpf: "111.111.111-11",
      }).success,
    ).toBe(false);
  });

  it("rejectsShortRgWhenProvided", () => {
    expect(
      associatesCrudFormSchema.safeParse({
        ...validBase,
        rg: "12",
      }).success,
    ).toBe(false);
  });

  it("requiresCategoryAndStatus", () => {
    expect(
      associatesCrudFormSchema.safeParse({
        ...validBase,
        categoryId: "",
        status: "",
      }).success,
    ).toBe(false);
  });
});