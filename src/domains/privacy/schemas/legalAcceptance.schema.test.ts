import { describe, expect, it } from "vitest";

import { buildLegalAcceptancesSchema } from "./legalAcceptance.schema";

describe("buildLegalAcceptancesSchema", () => {
  it("exige todos os códigos informados", () => {
    const schema = buildLegalAcceptancesSchema(["DOC-03", "DOC-01"]);
    expect(
      schema.safeParse({
        legalAcceptances: { "DOC-03": true, "DOC-01": false },
      }).success,
    ).toBe(false);
    expect(
      schema.safeParse({
        legalAcceptances: { "DOC-03": true, "DOC-01": true },
      }).success,
    ).toBe(true);
  });
});