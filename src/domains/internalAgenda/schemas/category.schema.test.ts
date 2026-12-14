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
      usesDocuments: false,
      usesPolls: false,
      usesRepertoire: false,
      usesThemeAudio: false,
      publicByDefault: false,
    });
    expect(parsed.success).toBe(true);
  });

  it("exige ícone selecionado", () => {
    const parsed = internalAgendaCategorySchema.safeParse({
      name: "Oficina",
      description: "",
      icon: "",
      active: true,
      presenceRequired: false,
      usesDocuments: false,
      usesPolls: false,
      usesRepertoire: false,
      usesThemeAudio: false,
      publicByDefault: false,
    });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(parsed.error.flatten().fieldErrors.icon?.[0]).toBe(
        "Selecione o ícone.",
      );
    }
  });
});
