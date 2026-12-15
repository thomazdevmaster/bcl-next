import { describe, expect, it } from "vitest";

import { publicPrivacyRequestSchema } from "./privacyRequest.schema";
import { buildLegalAcceptancesSchema } from "./legalAcceptance.schema";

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

describe("buildLegalAcceptancesSchema", () => {
  it("exige DOC-03 e DOC-01 no cadastro legado", () => {
    const schema = buildLegalAcceptancesSchema(["DOC-03", "DOC-01"]);
    expect(
      schema.safeParse({
        legalAcceptances: { "DOC-03": true, "DOC-01": true },
      }).success,
    ).toBe(true);
  });
});