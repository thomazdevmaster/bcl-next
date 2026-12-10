import { z } from "zod";

import {
  documentPublishFieldsSchema,
  refineDocumentPublishFormValues,
} from "@/domains/documents/schemas/documentPublish.schema";

export const internalAgendaPublishFieldsSchema =
  documentPublishFieldsSchema.extend({
    publishOnAgenda: z.boolean(),
  });

export type InternalAgendaPublishFormValues = z.infer<
  typeof internalAgendaPublishFieldsSchema
>;

export function createInternalAgendaPublishSchema(participantCount: number) {
  return internalAgendaPublishFieldsSchema.superRefine((values, ctx) =>
    refineDocumentPublishFormValues(values, ctx, {
      skipAudienceRequirement: participantCount > 0,
    }),
  );
}

/** Rascunho sem participantes carregados no diálogo (validação estrita de audiência). */
export const internalAgendaPublishSchema = createInternalAgendaPublishSchema(0);