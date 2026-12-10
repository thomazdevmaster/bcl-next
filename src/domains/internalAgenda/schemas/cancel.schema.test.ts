import { describe, expect, it } from "vitest";

import { internalAgendaCancelSchema } from "./cancel.schema";

describe("internalAgendaCancelSchema", () => {
  it("requires at least 10 characters", () => {
    expect(
      internalAgendaCancelSchema.safeParse({ cancellationReason: "curto" })
        .success,
    ).toBe(false);
    expect(
      internalAgendaCancelSchema.safeParse({
        cancellationReason: "Motivo válido para cancelar",
      }).success,
    ).toBe(true);
  });
});