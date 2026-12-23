import { describe, expect, it } from "vitest";

import {
  associateRegistrationDraftDisplayName,
  associateRegistrationDraftHasAssociate,
  associateRegistrationDraftStepLabel,
} from "./registrationDraftDisplay";

describe("registrationDraftDisplay", () => {
  it("resolve nome e etapa", () => {
    expect(
      associateRegistrationDraftDisplayName({
        firstName: "Ana",
        lastName: "Silva",
      }),
    ).toBe("Ana Silva");
    expect(associateRegistrationDraftStepLabel("profiles")).toBe(
      "Perfis e acesso",
    );
  });

  it("detecta associado já vinculado no payload", () => {
    expect(associateRegistrationDraftHasAssociate({ associateId: 12 })).toBe(
      true,
    );
    expect(associateRegistrationDraftHasAssociate({ associateId: "" })).toBe(
      false,
    );
  });
});