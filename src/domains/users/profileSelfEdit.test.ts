import { describe, expect, it } from "vitest";

import {
  showSignupCorrectionProfileFields,
  validateAwaitingApprovalProfileFields,
} from "./profileSelfEdit";

describe("profileSelfEdit", () => {
  it("ativa campos extras para pendência ou cadastro aguardando aprovação", () => {
    expect(
      showSignupCorrectionProfileFields("awaiting_approval", false),
    ).toBe(true);
    expect(showSignupCorrectionProfileFields("approved", true)).toBe(true);
    expect(showSignupCorrectionProfileFields("approved", false)).toBe(false);
  });

  it("valida CPF e RG opcionais", () => {
    expect(
      validateAwaitingApprovalProfileFields({
        birthDate: "1990-02-10",
        cpf: "529.982.247-25",
        rg: "",
      }),
    ).toEqual({});
    expect(
      validateAwaitingApprovalProfileFields({
        birthDate: "",
        cpf: "111.111.111-11",
        rg: "AB",
      }),
    ).toMatchObject({
      birthDate: expect.any(String),
      cpf: expect.any(String),
      rg: expect.any(String),
    });
  });
});