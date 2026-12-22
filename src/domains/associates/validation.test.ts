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
  it("allows associate-only personal step without musician student or user", () => {
    const payload = {
      ...basePayload(),
      fullName: "Ana Souza",
      birthDate: "1990-04-10",
      phone: "35999990000",
      rg: "MG1234567",
    };
    expect(
      issuesForAssociateRegistrationStep("personal", payload, []).length,
    ).toBe(0);
  });

  it("still requires enrollment roles when matrícula is part of the fluxo", () => {
    const payload = {
      ...basePayload(),
      deferEnrollment: false,
      fullName: "Ana Souza",
      birthDate: "1990-04-10",
      phone: "35999990000",
      rg: "MG1234567",
    };
    const issues = issuesForAssociateRegistrationStep("personal", payload, []);
    expect(issues.some((issue) => issue.path === "isStudent")).toBe(true);
  });
});