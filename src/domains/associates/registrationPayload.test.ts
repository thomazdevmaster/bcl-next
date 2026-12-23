import { describe, expect, it } from "vitest";

import {
  associateRegistrationPayloadForApi,
  defaultAssociateRegistrationPayload,
  mergeAssociateRegistrationPayload,
} from "@/domains/associates/registrationPayload";

describe("mergeAssociateRegistrationPayload", () => {
  it("preserva deferEnrollment e categoryId do rascunho", () => {
    const merged = mergeAssociateRegistrationPayload({
      fullName: "Maria Silva",
      categoryId: "3",
      deferEnrollment: true,
      registeredAt: "2026-01-15",
    });
    expect(merged.fullName).toBe("Maria Silva");
    expect(merged.categoryId).toBe("3");
    expect(merged.deferEnrollment).toBe(true);
    expect(merged.registeredAt).toBe("2026-01-15");
  });

  it("mantém deferEnrollment para matrícula posterior", () => {
    const merged = mergeAssociateRegistrationPayload({ deferEnrollment: false });
    expect(merged.deferEnrollment).toBe(true);
  });

  it("preserva personId e associateId do rascunho", () => {
    const merged = mergeAssociateRegistrationPayload({
      personId: 12,
      associateId: "34",
    });
    expect(merged.personId).toBe(12);
    expect(merged.associateId).toBe("34");
  });
});

describe("associateRegistrationPayloadForApi", () => {
  it("reusa ids do último salvamento quando o formulário perdeu os campos", () => {
    const base = defaultAssociateRegistrationPayload();
    const values = {
      ...base,
      fullName: "João Souza",
      personId: null,
      associateId: null,
    };
    const apiPayload = associateRegistrationPayloadForApi(values, undefined, {
      personId: 9,
      associateId: 18,
    });
    expect(apiPayload.personId).toBe(9);
    expect(apiPayload.associateId).toBe("18");
    expect(apiPayload).not.toHaveProperty("password");
  });
});