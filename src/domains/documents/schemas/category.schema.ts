import { z } from "zod";

export const documentCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Informe o nome da categoria.")
    .max(80, "O nome deve ter no máximo 80 caracteres."),
  description: z
    .string()
    .trim()
    .max(5000, "A descrição deve ter no máximo 5000 caracteres."),
  active: z.boolean(),
});

export type DocumentCategoryFormValues = z.infer<typeof documentCategorySchema>;