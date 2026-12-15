import { z } from "zod";

import { DATA_SUBJECT_REQUEST_TYPE_LABEL } from "../types";

const requestTypes = Object.keys(
  DATA_SUBJECT_REQUEST_TYPE_LABEL,
) as [string, ...string[]];

export const publicPrivacyRequestSchema = z.object({
  requesterName: z.string().trim().min(2, "Informe seu nome."),
  requesterEmail: z.string().trim().email("Informe um e-mail válido."),
  requesterPhone: z.string().trim(),
  requestType: z.enum(requestTypes, {
    error: "Selecione o tipo de solicitação.",
  }),
  details: z.string().trim().max(4000, "Use até 4.000 caracteres."),
});

export type PublicPrivacyRequestFormValues = z.infer<
  typeof publicPrivacyRequestSchema
>;

export const legalAcceptanceCheckboxSchema = z.object({
  acceptTerms: z.boolean().refine((value) => value, {
    message: "Aceite os Termos de Uso para continuar.",
  }),
  acceptPrivacy: z.boolean().refine((value) => value, {
    message: "Aceite a Política de Privacidade para continuar.",
  }),
});

export type LegalAcceptanceCheckboxValues = z.infer<
  typeof legalAcceptanceCheckboxSchema
>;