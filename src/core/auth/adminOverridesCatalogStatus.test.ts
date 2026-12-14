import { describe, expect, it } from "vitest";

import { adminOverridesCatalogStatus } from "./permissions";

describe("adminOverridesCatalogStatus", () => {
  it("libera só para administrador", () => {
    expect(adminOverridesCatalogStatus(["admin"])).toBe(true);
    expect(adminOverridesCatalogStatus(["secretario", "admin"])).toBe(true);
    expect(adminOverridesCatalogStatus(["secretario"])).toBe(false);
    expect(adminOverridesCatalogStatus(["maestro"])).toBe(false);
  });
});
