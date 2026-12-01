import { z } from "zod";

export const associateCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Informe o nome da categoria.")
    .max(80, "O nome deve ter no máximo 80 caracteres."),
  active: z.boolean(),
  slug: z
    .string()
    .trim()
    .max(80, "O slug deve ter no máximo 80 caracteres."),
});

export type AssociateCategoryFormValues = z.infer<typeof associateCategorySchema>;