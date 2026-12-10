import { z } from "zod";

export const internalAgendaCancelSchema = z.object({
  cancellationReason: z
    .string()
    .trim()
    .min(10, "Descreva o motivo com pelo menos 10 caracteres.")
    .max(5000, "O motivo é muito longo."),
});

export type InternalAgendaCancelFormValues = z.infer<
  typeof internalAgendaCancelSchema
>;