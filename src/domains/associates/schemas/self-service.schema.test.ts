import { describe, expect, it } from "vitest";

import { STRUCTURED_ADDRESS_EMPTY } from "@/domains/people/structuredAddress";

import { associateSelfServiceSchema } from "./self-service.schema";

const validSelfService = {
  fullName: "Carlos Mendes",
  birthDate: "1985-06-10",
  cpf: "529.982.247-25",
  rg: "MG1234567",
  email: "carlos@example.com",
  phone: "(31) 3333-4444",
  ...STRUCTURED_ADDRESS_EMPTY,
  street: "Rua A",
  addressNumber: "100",
  neighborhood: "Centro",
  city: "Luminárias",
  state: "MG",
  postalCode: "37240-000",
  maritalStatus: "casado" as const,
  profession: "Professor",
  photoUrl: "",
  wantsUser: false,
  username: "",
  password: "",
  confirmPassword: "",
};

describe("associateSelfServiceSchema", () => {
  it("acceptsValidSelfServicePayload", () => {
    expect(associateSelfServiceSchema.safeParse(validSelfService).success).toBe(
      true,
    );
  });

  it("acceptsDigitsOnlyCep", () => {
    expect(
      associateSelfServiceSchema.safeParse({
        ...validSelfService,
        postalCode: "37240000",
      }).success,
    ).toBe(true);
  });

  it("rejectsInvalidPhone", () => {
    expect(
      associateSelfServiceSchema.safeParse({
        ...validSelfService,
        phone: "123",
      }).success,
    ).toBe(false);
  });

  it("rejectsEmptyName", () => {
    expect(
      associateSelfServiceSchema.safeParse({
        ...validSelfService,
        fullName: "   ",
      }).success,
    ).toBe(false);
  });

  it("rejectsExternalPhotoUrl", () => {
    expect(
      associateSelfServiceSchema.safeParse({
        ...validSelfService,
        photoUrl: "https://example.com/foto.jpg",
      }).success,
    ).toBe(false);
  });

  it("acceptsManagedPhotoUrl", () => {
    expect(
      associateSelfServiceSchema.safeParse({
        ...validSelfService,
        photoUrl: "http://localhost:8080/files/people/abc.png",
      }).success,
    ).toBe(true);
  });

  it("requiresEmailWhenWantsUser", () => {
    expect(
      associateSelfServiceSchema.safeParse({
        ...validSelfService,
        email: "",
        wantsUser: true,
      }).success,
    ).toBe(false);
  });

  it("acceptsWantsUserWithEmailAndOptionalPassword", () => {
    expect(
      associateSelfServiceSchema.safeParse({
        ...validSelfService,
        wantsUser: true,
        username: "carlos.mendes",
        password: "senha1234",
        confirmPassword: "senha1234",
      }).success,
    ).toBe(true);
  });

  it("rejectsMismatchedPasswordConfirmation", () => {
    expect(
      associateSelfServiceSchema.safeParse({
        ...validSelfService,
        wantsUser: true,
        password: "senha1234",
        confirmPassword: "outra",
      }).success,
    ).toBe(false);
  });
});
