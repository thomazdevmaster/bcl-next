import { z } from "zod";

import { normalizeDocumentHref } from "../documentLink";

export const documentLinkSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, "Informe o texto visível do link.")
    .max(300, "Máximo de 300 caracteres."),
  href: z
    .string()
    .trim()
    .min(1, "Informe o endereço do link.")
    .max(2000, "Máximo de 2000 caracteres.")
    .refine(
      (value) => normalizeDocumentHref(value) != null,
      "Use um endereço válido, como google.com, https://… ou /privacidade.",
    ),
});

export type DocumentLinkFormInput = z.input<typeof documentLinkSchema>;
export type DocumentLinkFormValues = z.infer<typeof documentLinkSchema>;
