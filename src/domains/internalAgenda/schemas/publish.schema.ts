import { z } from "zod";

import { documentPublishSchema } from "@/domains/documents/schemas/documentPublish.schema";

export const internalAgendaPublishSchema = documentPublishSchema.extend({
  publishOnAgenda: z.boolean(),
});

export type InternalAgendaPublishFormValues = z.infer<
  typeof internalAgendaPublishSchema
>;