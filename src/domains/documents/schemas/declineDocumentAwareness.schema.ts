import { z } from "zod";

export const declineDocumentAwarenessSchema = z.object({
  justification: z
    .string()
    .trim()
    .min(10, "Informe pelo menos 10 caracteres.")
    .max(500, "Use no máximo 500 caracteres."),
});

export type DeclineDocumentAwarenessFormValues = z.infer<
  typeof declineDocumentAwarenessSchema
>;