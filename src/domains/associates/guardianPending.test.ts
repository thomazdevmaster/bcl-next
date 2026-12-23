import { describe, expect, it } from "vitest";

import {
  associateIsMinorWithoutGuardian,
  associateMinorGuardianHoverTitle,
} from "./guardianPending";

describe("associateMinorGuardianRowMeta", () => {
  it("destaca menor sem responsável", () => {
    expect(
      associateIsMinorWithoutGuardian({
        birthDate: "2015-01-01",
        guardianId: null,
      }),
    ).toBe(true);
  });

  it("monta tooltip do responsável no hover", () => {
    const title = associateMinorGuardianHoverTitle({
      birthDate: "2015-01-01",
      guardianId: 9,
      guardianName: "Maria Silva",
      guardianRelationship: "mae",
      guardianPhone: "35999998888",
    });
    expect(title).toContain("Maria Silva");
    expect(title).toContain("Mãe");
    expect(title).toContain("Tel.");
  });
});