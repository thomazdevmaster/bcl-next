import { z } from "zod";

export const internalAgendaItemSchema = z.object({
  categoryId: z.string().min(1, "Selecione o tipo de evento."),
  title: z.string().trim().min(2, "Informe o título.").max(200),
  description: z.string().max(5000),
  startsAt: z.string().min(1, "Informe o início."),
  endsAt: z.string(),
  venue: z.string().max(300),
  videoUrl: z.string().max(2000),
  coverUrl: z.string().max(2000),
  visibility: z.enum(["public", "internal"]),
  presenceRequired: z.boolean(),
});

export type InternalAgendaItemFormValues = z.infer<typeof internalAgendaItemSchema>;