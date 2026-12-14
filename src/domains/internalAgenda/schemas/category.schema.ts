import { z } from "zod";

export const internalAgendaCategorySchema = z.object({
  name: z.string().trim().min(2, "Informe o nome.").max(80),
  description: z.string().max(500),
  icon: z.string().trim().min(1, "Selecione o ícone.").max(60),
  active: z.boolean(),
  presenceRequired: z.boolean(),
  usesDocuments: z.boolean(),
  usesPolls: z.boolean(),
  usesRepertoire: z.boolean(),
  usesThemeAudio: z.boolean(),
  publicByDefault: z.boolean(),
});

export type InternalAgendaCategoryFormValues = z.infer<
  typeof internalAgendaCategorySchema
>;