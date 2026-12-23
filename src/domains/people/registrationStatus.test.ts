import { describe, expect, it } from "vitest";

import {
  registrationStatusClass,
  registrationStatusLabel,
} from "./registrationStatus";

describe("registrationStatus", () => {
  it("labelsAllRegistrationStates", () => {
    expect(registrationStatusLabel("active")).toBe("Ativo");
    expect(registrationStatusLabel("expiring")).toBe("A expirar");
    expect(registrationStatusLabel("expired")).toBe("Expirado");
    expect(registrationStatusLabel("inactive")).toBe("Inativo");
  });

  it("appliesBadgeColors", () => {
    expect(registrationStatusClass("active")).toContain("emerald");
    expect(registrationStatusClass("expiring")).toContain("amber");
    expect(registrationStatusClass("expired")).toContain("red");
    expect(registrationStatusClass("inactive")).toContain("neutral");
  });
});