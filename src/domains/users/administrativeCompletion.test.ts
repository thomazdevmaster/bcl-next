import { describe, expect, it } from "vitest";

import { evaluateAssociateAdministrativeCompletion } from "./administrativeCompletion";

const completeAssociate = {
  firstName: "Maria",
  lastName: "Silva",
  birthDate: "1990-05-10",
  status: "active",
  phone: "35999998888",
  cpf: null,
  rg: null,
  photoUrl: "",
  complement: "",
  unit: "",
  street: "",
};

describe("evaluateAssociateAdministrativeCompletion", () => {
  it("ignores photo complement and unit when core data is valid", () => {
    expect(
      evaluateAssociateAdministrativeCompletion({
        ...completeAssociate,
        photoUrl: null,
        complement: null,
        unit: null,
      }),
    ).toBe("complete");
  });

  it("marks incomplete when phone is missing or invalid", () => {
    expect(
      evaluateAssociateAdministrativeCompletion({
        ...completeAssociate,
        phone: "",
      }),
    ).toBe("incomplete");
    expect(
      evaluateAssociateAdministrativeCompletion({
        ...completeAssociate,
        phone: null,
      }),
    ).toBe("incomplete");
  });

  it("does not require student or musician blocks when roles include aluno", () => {
    expect(
      evaluateAssociateAdministrativeCompletion({
        ...completeAssociate,
        roles: ["aluno", "socio"],
      }),
    ).toBe("complete");
  });
});