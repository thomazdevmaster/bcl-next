import { describe, expect, it } from "vitest";

import { ENROLLMENT_EMPTY_PAYLOAD } from "@/domains/enrollments/defaults";

import type { AssociateRegistrationPayload } from "./steps";
import { issuesForAssociateRegistrationStep } from "./validation";

const basePayload = (): AssociateRegistrationPayload => ({
  ...ENROLLMENT_EMPTY_PAYLOAD,
  categoryId: "1",
  registeredAt: "2025-01-01",
  deferEnrollment: true,
});

describe("issuesForAssociateRegistrationStep", () => {
  it("valida dados pessoais sem exigir músico, aluno ou usuário", () => {
    const payload = {
      ...basePayload(),
      fullName: "Ana Souza",
      birthDate: "1990-04-10",
      phone: "35999990000",
      rg: "MG1234567",
    };
    expect(
      issuesForAssociateRegistrationStep("personal", payload).length,
    ).toBe(0);
  });
});