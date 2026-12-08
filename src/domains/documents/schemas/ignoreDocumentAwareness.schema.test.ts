import { describe, expect, it } from "vitest";

import { ignoreDocumentAwarenessSchema } from "./ignoreDocumentAwareness.schema";

describe("ignoreDocumentAwarenessSchema", () => {
  it("exige justificativa mínima", () => {
    const result = ignoreDocumentAwarenessSchema.safeParse({
      justification: "curta",
    });
    expect(result.success).toBe(false);
  });

  it("aceita justificativa válida", () => {
    const result = ignoreDocumentAwarenessSchema.safeParse({
      justification: "Destinatário em licença médica prolongada.",
    });
    expect(result.success).toBe(true);
  });
});