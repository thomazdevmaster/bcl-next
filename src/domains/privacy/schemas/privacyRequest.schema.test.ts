import { describe, expect, it } from "vitest";

import {
  legalAcceptanceCheckboxSchema,
  publicPrivacyRequestSchema,
} from "./privacyRequest.schema";

describe("publicPrivacyRequestSchema", () => {
  it("exige tipo e e-mail válidos", () => {
    const parsed = publicPrivacyRequestSchema.safeParse({
      requesterName: "Ana",
      requesterEmail: "ana@example.com",
      requesterPhone: "",
      requestType: "access",
      details: "",
    });
    expect(parsed.success).toBe(true);
  });

  it("rejeita tipo ausente", () => {
    const parsed = publicPrivacyRequestSchema.safeParse({
      requesterName: "Ana",
      requesterEmail: "ana@example.com",
      requesterPhone: "",
      requestType: "",
      details: "",
    });
    expect(parsed.success).toBe(false);
  });
});

describe("legalAcceptanceCheckboxSchema", () => {
  it("exige os dois aceites", () => {
    expect(
      legalAcceptanceCheckboxSchema.safeParse({
        acceptTerms: true,
        acceptPrivacy: false,
      }).success,
    ).toBe(false);
    expect(
      legalAcceptanceCheckboxSchema.safeParse({
        acceptTerms: true,
        acceptPrivacy: true,
      }).success,
    ).toBe(true);
  });
});