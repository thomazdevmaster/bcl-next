import { describe, expect, it } from "vitest";

import { defaultAssociateRegistrationPayload } from "./registrationPayload";
import {
  associateSecretaryStepsFor,
  normalizeAssociateSecretaryStepId,
} from "./steps";

describe("associateSecretaryStepsFor", () => {
  it("não inclui etapa Responsável para menor", () => {
    const payload = {
      ...defaultAssociateRegistrationPayload(),
      birthDate: "2015-01-01",
    };
    const ids = associateSecretaryStepsFor(payload).map((step) => step.id);
    expect(ids).toEqual(["personal", "profiles", "summary"]);
  });

  it("mapeia rascunho legado guardian → profiles", () => {
    expect(normalizeAssociateSecretaryStepId("guardian")).toBe("profiles");
  });
});