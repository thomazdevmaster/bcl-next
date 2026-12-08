import { describe, expect, it } from "vitest";

import {
  appendPersonNamePartsToPayload,
  fullNameFormValueFromItem,
  personFullNameFromParts,
  personFullNameSchema,
  splitPersonFullName,
} from "./personName";

describe("personName", () => {
  it("composes and splits full name", () => {
    expect(personFullNameFromParts("Maria", "Silva")).toBe("Maria Silva");
    expect(splitPersonFullName("José da Silva")).toEqual({
      firstName: "José",
      lastName: "da Silva",
    });
  });

  it("reads full name from API item", () => {
    expect(
      fullNameFormValueFromItem({ firstName: "Ana", lastName: "Lima" }),
    ).toBe("Ana Lima");
    expect(fullNameFormValueFromItem({ fullName: "Pedro Souza" })).toBe(
      "Pedro Souza",
    );
  });

  it("validates at least two name parts", () => {
    expect(personFullNameSchema.safeParse("Maria Silva").success).toBe(true);
    expect(personFullNameSchema.safeParse("Maria").success).toBe(false);
  });

  it("writes API payload columns", () => {
    const payload: Record<string, unknown> = { fullName: "x" };
    appendPersonNamePartsToPayload(payload, {
      fullName: "Carlos Alberto Mendes",
    });
    expect(payload).toEqual({
      firstName: "Carlos",
      lastName: "Alberto Mendes",
    });
  });
});