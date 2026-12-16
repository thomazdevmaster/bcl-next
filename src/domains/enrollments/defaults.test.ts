import { describe, expect, it } from "vitest";

import { mergeEnrollmentPayload } from "./defaults";

describe("mergeEnrollmentPayload", () => {
  it("normalizesNumericPersonIdsToStringsForSelects", () => {
    const payload = mergeEnrollmentPayload({
      existingPersonId: 22 as unknown as string,
      guardianId: 7 as unknown as string,
      fullName: "Adriano Junqueira De Souza",
    });
    expect(payload.existingPersonId).toBe("22");
    expect(payload.guardianId).toBe("7");
  });
});
