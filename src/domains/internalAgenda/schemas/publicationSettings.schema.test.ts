import { describe, expect, it } from "vitest";

import {
  internalAgendaPublicationSettingsSchema,
  publicationSettingsFromDraft,
} from "./publicationSettings.schema";

describe("internalAgendaPublicationSettingsSchema", () => {
  it("aceita rascunho só com flag de agenda", () => {
    const parsed = internalAgendaPublicationSettingsSchema.safeParse({
      publishOnAgenda: true,
    });
    expect(parsed.success).toBe(true);
  });

  it("permite ignorar agenda", () => {
    const parsed = internalAgendaPublicationSettingsSchema.safeParse({
      publishOnAgenda: false,
    });
    expect(parsed.success).toBe(true);
  });

  it("mapeia rascunho da API", () => {
    expect(
      publicationSettingsFromDraft({
        publishOnAgenda: true,
      }),
    ).toEqual({
      publishOnAgenda: true,
    });
  });

  it("ignora eventTypeId legado no rascunho", () => {
    expect(
      publicationSettingsFromDraft({
        publishOnAgenda: false,
        eventTypeId: 3,
      }),
    ).toEqual({
      publishOnAgenda: false,
    });
  });

  it("assume publicar na agenda quando o rascunho está vazio", () => {
    expect(publicationSettingsFromDraft(null)).toEqual({
      publishOnAgenda: true,
    });
    expect(publicationSettingsFromDraft(undefined)).toEqual({
      publishOnAgenda: true,
    });
  });
});