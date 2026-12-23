import { describe, expect, it } from "vitest";

import { defaultAssociateRegistrationPayload } from "./registrationPayload";
import {
  isGuardianStepDeferred,
  issuesForAssociateSecretaryStep,
} from "./secretaryValidation";

describe("guardian step deferral", () => {
  it("aceita etapa responsável vazia no assistente da secretaria", () => {
    const payload = {
      ...defaultAssociateRegistrationPayload(),
      birthDate: "2015-01-15",
      guardianId: "",
      guardianRelationship: "",
      guardian: {
        fullName: "",
        birthDate: "",
        phone: "",
        email: "",
      },
    };
    expect(isGuardianStepDeferred(payload)).toBe(true);
    expect(issuesForAssociateSecretaryStep("guardian", payload)).toEqual([]);
  });
});