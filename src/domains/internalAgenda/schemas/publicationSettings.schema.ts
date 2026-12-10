import { z } from "zod";

import type { InternalAgendaPublicationDraft } from "../types";

export const internalAgendaPublicationSettingsSchema = z.object({
  publishOnAgenda: z.boolean(),
});

export type InternalAgendaPublicationSettingsValues = z.infer<
  typeof internalAgendaPublicationSettingsSchema
>;

export function publicationSettingsFromDraft(
  draft?: InternalAgendaPublicationDraft | null,
): InternalAgendaPublicationSettingsValues {
  return {
    // Itens da agenda interna costumam ir para /agenda após publicação; só fica false se a API gravou explicitamente.
    publishOnAgenda: draft?.publishOnAgenda ?? true,
  };
}