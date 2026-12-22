import { describe, expect, it } from "vitest";

import { hasOpenSignupPendency } from "./signupResubmit";

describe("hasOpenSignupPendency", () => {
  it("é verdadeiro quando aguarda aprovação e há mensagem", () => {
    expect(
      hasOpenSignupPendency({
        approvalStatus: "awaiting_approval",
        signupPendencyMessage: " Corrija o telefone. ",
      }),
    ).toBe(true);
  });

  it("é falso quando aprovado ou sem mensagem", () => {
    expect(
      hasOpenSignupPendency({
        approvalStatus: "approved",
        signupPendencyMessage: "Antiga",
      }),
    ).toBe(false);
    expect(
      hasOpenSignupPendency({
        approvalStatus: "awaiting_approval",
        signupPendencyMessage: "   ",
      }),
    ).toBe(false);
  });
});