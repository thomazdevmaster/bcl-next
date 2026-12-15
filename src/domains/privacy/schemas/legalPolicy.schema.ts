import { z } from "zod";

export const legalAcceptancePolicySchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, "Informe o código.")
    .max(40, "Máximo de 40 caracteres.")
    .regex(
      /^[A-Za-z0-9][A-Za-z0-9._-]*$/,
      "Use letras, números, ponto, traço ou sublinhado.",
    ),
  title: z.string().trim().min(2, "Informe o título.").max(200),
  portalPath: z
    .string()
    .trim()
    .max(120)
    .refine(
      (value) => value.length === 0 || value.startsWith("/"),
      "O caminho deve começar com /.",
    ),
  documentId: z.string().trim(),
  requiredOnSignup: z.boolean(),
  active: z.boolean(),
  sortOrder: z
    .union([z.number(), z.string()])
    .transform((value) => {
      const parsed =
        typeof value === "number"
          ? value
          : Number(String(value).trim() || "0");
      return Number.isFinite(parsed) ? Math.trunc(parsed) : 0;
    })
    .pipe(z.number().int().min(0).max(9999)),
});

export type LegalAcceptancePolicyFormInput = z.input<
  typeof legalAcceptancePolicySchema
>;

export type LegalAcceptancePolicyFormValues = z.infer<
  typeof legalAcceptancePolicySchema
>;