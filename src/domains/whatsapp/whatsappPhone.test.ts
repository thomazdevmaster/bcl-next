import { describe, expect, it } from "vitest";

import { whatsAppDestinationDigits } from "./whatsappPhone";

describe("whatsAppDestinationDigits", () => {
  it("normalizesBrazilianNumbersWithCountryCode", () => {
    expect(whatsAppDestinationDigits("(35) 99999-8888")).toBe("5535999998888");
    expect(whatsAppDestinationDigits("3599998888")).toBe("553599998888");
    expect(whatsAppDestinationDigits("+55 35 99999-8888")).toBe("5535999998888");
  });

  it("rejectsIncompleteNumbers", () => {
    expect(whatsAppDestinationDigits("")).toBeNull();
    expect(whatsAppDestinationDigits("123")).toBeNull();
  });
});
