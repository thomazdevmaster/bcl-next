import { z } from "zod";

export const documentTemplateMetadataSchema = z.object({
  name: z.string().trim().min(2, "Informe o nome do template."),
  categoryId: z.string().min(1, "Selecione a categoria."),
  code: z.string().trim(),
  description: z.string().trim(),
  active: z.boolean(),
  hasForm: z.boolean(),
  headerFragmentId: z.string(),
  footerFragmentId: z.string(),
  omitHeaderOnFirstPage: z.boolean(),
  headerExcludedPagesText: z.string().trim(),
  watermarkEnabled: z.boolean(),
  watermarkText: z.string().trim(),
  watermarkImageUrl: z.string(),
  watermarkOpacity: z.string(),
});

export type DocumentTemplateMetadataValues = z.infer<
  typeof documentTemplateMetadataSchema
>;

export const documentTemplateVersionSchema = z.object({
  bodyHtml: z.string().min(1, "Informe o conteúdo do modelo."),
  changeSummary: z
    .string()
    .trim()
    .min(2, "Descreva o que mudou nesta versão."),
  bump: z.enum(["major", "minor", "patch"]).optional(),
});

export type DocumentTemplateVersionFormValues = z.infer<
  typeof documentTemplateVersionSchema
>;
