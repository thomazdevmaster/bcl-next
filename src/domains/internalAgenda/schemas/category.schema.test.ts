import { describe, expect, it } from "vitest";

import { internalAgendaCategorySchema } from "./category.schema";

describe("internalAgendaCategorySchema", () => {
  it("acceptsPresenceRequiredFlag", () => {
    const parsed = internalAgendaCategorySchema.safeParse({
      name: "Convocação",
      description: "",
      icon: "campaign",
      active: true,
      presenceRequired: true,
    });
    expect(parsed.success).toBe(true);
  });
});