import { z } from "zod";

export const FALLBACK_SIGNUP_LEGAL_CODES = ["DOC-03", "DOC-01"] as const;

export function buildLegalAcceptancesSchema(requiredCodes: readonly string[]) {
  const codes =
    requiredCodes.length > 0 ? requiredCodes : [...FALLBACK_SIGNUP_LEGAL_CODES];
  return z
    .object({
      legalAcceptances: z.record(z.string(), z.boolean()),
    })
    .superRefine(({ legalAcceptances }, context) => {
      for (const code of codes) {
        if (!legalAcceptances[code]) {
          context.addIssue({
            code: "custom",
            path: ["legalAcceptances", code],
            message: "Marque o aceite para continuar.",
          });
        }
      }
    });
}

export function emptyLegalAcceptanceValues(
  codes: readonly string[],
): { legalAcceptances: Record<string, boolean> } {
  const list =
    codes.length > 0 ? codes : [...FALLBACK_SIGNUP_LEGAL_CODES];
  return {
    legalAcceptances: Object.fromEntries(list.map((code) => [code, false])),
  };
}