import { describe, expect, it } from "vitest";

import { declineDocumentAwarenessSchema } from "./declineDocumentAwareness.schema";

describe("declineDocumentAwarenessSchema", () => {
  it("exige justificativa com pelo menos 10 caracteres", () => {
    expect(
      declineDocumentAwarenessSchema.safeParse({
        justification: "123456789",
      }).success,
    ).toBe(false);
    expect(
      declineDocumentAwarenessSchema.safeParse({
        justification: "1234567890",
      }).success,
    ).toBe(true);
  });
});