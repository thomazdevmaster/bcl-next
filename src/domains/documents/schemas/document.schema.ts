import { z } from "zod";

export const documentMetadataSchema = z.object({
  title: z
    .string()
    .trim()
    .max(200, "O título deve ter no máximo 200 caracteres."),
  categoryId: z
    .string()
    .trim()
    .min(1, "Selecione uma categoria."),
  description: z.string().trim().max(5000, "Descrição longa demais."),
  notes: z.string().trim().max(5000, "Observação longa demais."),
});

export const documentEditSchema = documentMetadataSchema.extend({
  title: z
    .string()
    .trim()
    .min(1, "Informe o título.")
    .max(200, "O título deve ter no máximo 200 caracteres."),
});

/** Alias legado nos testes e chamadas de API. */
export const documentSchema = documentEditSchema;

export type DocumentFormValues = z.infer<typeof documentMetadataSchema>;

export const documentBatchItemSchema = z.object({
  filename: z
    .string()
    .trim()
    .min(1, "Informe o nome do arquivo.")
    .max(200, "O nome do arquivo deve ter no máximo 200 caracteres."),
  title: z
    .string()
    .trim()
    .max(200, "O título deve ter no máximo 200 caracteres."),
});

export type DocumentBatchItemValues = z.infer<typeof documentBatchItemSchema>;