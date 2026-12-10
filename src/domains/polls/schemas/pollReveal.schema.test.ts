import { describe, expect, it } from "vitest";

import { toPollRevealPayload } from "./pollReveal.schema";

describe("pollReveal.schema", () => {
  it("maps reveal flags to API payload", () => {
    expect(
      toPollRevealPayload({
        acknowledgeIncomplete: true,
        markMissingAsAbstained: false,
      }),
    ).toEqual({
      acknowledgeIncomplete: true,
      markMissingAsAbstained: false,
    });
  });
});