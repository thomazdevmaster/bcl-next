import { describe, expect, it } from "vitest";

import {
  applyStructuredAddressToPayload,
  formatPersonAddress,
  normalizeStructuredAddressFormValues,
} from "./structuredAddress";

describe("structured address helpers", () => {
  it("normalizes API snake_case and drops address", () => {
    const result = normalizeStructuredAddressFormValues({
      address: "legado",
      street: "Rua A",
      address_number: "10",
      postal_code: "37240000",
    });
    expect(result.address).toBeUndefined();
    expect(result.street).toBe("Rua A");
    expect(result.addressNumber).toBe("10");
    expect(result.postalCode).toBe("37240-000");
  });

  it("sends structured fields in payload", () => {
    const payload: Record<string, unknown> = {};
    applyStructuredAddressToPayload(payload, {
      street: "Rua B",
      addressNumber: "2",
      postalCode: "37240-000",
      city: "Luminárias",
      state: "MG",
    });
    expect(payload.street).toBe("Rua B");
    expect(payload.postalCode).toBe("37240000");
    expect(payload.address).toBeUndefined();
  });

  it("sends digits-only postal code without changing persistence", () => {
    const payload: Record<string, unknown> = {};
    applyStructuredAddressToPayload(payload, {
      street: "Rua B",
      postalCode: "37240000",
    });
    expect(payload.postalCode).toBe("37240000");
  });

  it("falls back to legacy address line when structured columns are empty", () => {
    const result = normalizeStructuredAddressFormValues({
      address: "Rua Silva Pinto, 96, Centro, Luminárias - MG, CEP 37240-000",
    });
    expect(result.street).toBe("Rua Silva Pinto");
    expect(result.addressNumber).toBe("96");
    expect(result.city).toBe("Luminárias");
    expect(result.state).toBe("MG");
    expect(result.postalCode).toBe("37240-000");
  });

  it("formats display line from structured fields", () => {
    const line = formatPersonAddress({
      street: "Rua Silva Pinto",
      addressNumber: "96",
      neighborhood: "Centro",
      city: "Luminárias",
      state: "MG",
      postalCode: "37240-000",
    });
    expect(line).toContain("Rua Silva Pinto");
    expect(line).toContain("Luminárias - MG");
    expect(line).toContain("CEP 37240-000");
  });
});