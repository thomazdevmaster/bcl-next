import { describe, expect, it } from "vitest";

import {
  formatPostalCode,
  isPostalCode,
  isPostalCodeOrEmpty,
} from "./cep";

describe("postal code formats", () => {
  it("formats eight digits with a hyphen", () => {
    expect(formatPostalCode("37240000")).toBe("37240-000");
    expect(formatPostalCode("37240-000")).toBe("37240-000");
  });

  it("accepts hyphenated CEP and digits only", () => {
    expect(isPostalCode("37240-000")).toBe(true);
    expect(isPostalCode("37240000")).toBe(true);
    expect(isPostalCode(" 37240000 ")).toBe(true);
  });

  it("rejects incomplete or mixed CEP values", () => {
    expect(isPostalCode("")).toBe(false);
    expect(isPostalCode("37240")).toBe(false);
    expect(isPostalCode("37240-00")).toBe(false);
    expect(isPostalCode("37240 000")).toBe(false);
    expect(isPostalCodeOrEmpty("")).toBe(true);
    expect(isPostalCodeOrEmpty("37240")).toBe(false);
  });
});
