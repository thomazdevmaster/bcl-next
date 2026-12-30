import { z } from "zod";

/** Validação ao enviar para curadoria (aceites obrigatórios). */
export const storyDraftSchema = z.object({
  title: z.string().trim().min(3, "Informe um título com pelo menos 3 caracteres."),
  excerpt: z
    .string()
    .trim()
    .min(10, "Escreva um resumo com pelo menos 10 caracteres."),
  body: z
    .string()
    .trim()
    .min(20, "Escreva seu relato com pelo menos 20 caracteres."),
  displayMode: z.enum(["full", "initials"]),
  imageRightsAccepted: z.boolean().refine((value) => value, {
    message: "Confirme o direito de uso das imagens.",
  }),
  editorialAccepted: z.boolean().refine((value) => value, {
    message: "Aceite a revisão editorial da banda.",
  }),
});

export type StoryDraftFormValues = z.infer<typeof storyDraftSchema>;

/** Validação ao salvar rascunho (sem exigir aceites nem corpo completo). */
export const storyDraftSaveSchema = z.object({
  title: z.string().trim().min(3, "Informe um título com pelo menos 3 caracteres."),
  excerpt: z
    .string()
    .trim()
    .min(10, "Escreva um resumo com pelo menos 10 caracteres."),
  body: z.string(),
  displayMode: z.enum(["full", "initials"]),
  imageRightsAccepted: z.boolean(),
  editorialAccepted: z.boolean(),
});

export type StoryDraftSaveValues = z.infer<typeof storyDraftSaveSchema>;