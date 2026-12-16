import { z } from "zod";
import { isPostalCode, POSTAL_CODE_INVALID_MESSAGE } from "@/domains/people/cep";
import { applyStructuredAddressToPayload } from "@/domains/people/structuredAddress";
import { isValidCpf } from "@/domains/people/types";
import { buildLegalAcceptancesSchema } from "@/domains/privacy/schemas/legalAcceptance.schema";

const dateIsNotFuture = (value: string) => {
  if (!value) return false;
  const parsed = z.iso.date().safeParse(value);
  return parsed.success && new Date(`${value}T00:00:00`) <= new Date();
};

const brazilianStates = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG",
  "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO",
] as const;

const googleCompletionBaseSchema = z.object({
    username: z
      .string()
      .trim()
      .toLowerCase()
      .regex(
        /^[a-z0-9][a-z0-9._-]{2,59}$/,
        "Use de 3 a 60 caracteres: letras minúsculas, números, ponto, hífen ou _.",
      ),
    birthDate: z
      .string()
      .min(1, "Informe a data de nascimento.")
      .refine(dateIsNotFuture, "Informe uma data de nascimento válida e não futura."),
    phone: z.string().refine((value) => {
      const digits = value.replace(/\D/g, "");
      return digits.length >= 10 && digits.length <= 11;
    }, "Informe um telefone com DDD."),
    cpf: z.string(),
    rg: z.string(),
    postalCode: z.string().refine(isPostalCode, POSTAL_CODE_INVALID_MESSAGE),
    street: z.string().trim().min(1, "Informe o logradouro."),
    addressNumber: z.string().trim().min(1, "Informe o número ou S/N."),
    complement: z.string(),
    unit: z.string(),
    neighborhood: z.string().trim().min(1, "Informe o bairro."),
    city: z.string().trim().min(1, "Informe a cidade."),
    state: z.enum(brazilianStates, { error: "Selecione a UF." }),
  });

export function buildGoogleCompletionSchema(requiredLegalCodes: readonly string[]) {
  return googleCompletionBaseSchema
    .merge(buildLegalAcceptancesSchema(requiredLegalCodes))
    .superRefine(({ birthDate, cpf, rg }, context) => {
    const parsed = z.iso.date().safeParse(birthDate);
    if (parsed.success) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const birth = new Date(`${birthDate}T00:00:00`);
      const adultAt = new Date(birth);
      adultAt.setFullYear(adultAt.getFullYear() + 18);
      if (adultAt > today) {
        context.addIssue({
          code: "custom",
          path: ["birthDate"],
          message:
            "Menores de idade são cadastrados pela banda junto com o responsável.",
        });
      }
    }
    const cpfValue = cpf.trim();
    if (cpfValue && !isValidCpf(cpfValue)) {
      context.addIssue({
        code: "custom",
        path: ["cpf"],
        message: "Informe um CPF válido.",
      });
    }
    const rgValue = rg.replace(/[^A-Za-z0-9]/g, "");
    if (rgValue && (rgValue.length < 5 || rgValue.length > 14)) {
      context.addIssue({
        code: "custom",
        path: ["rg"],
        message: "Informe um RG válido.",
      });
    }
  });
}

export const googleCompletionSchema = buildGoogleCompletionSchema(["DOC-03", "DOC-01"]);

export type GoogleCompletionFormValues = z.infer<typeof googleCompletionSchema>;

export function googleCompletionPayload(values: GoogleCompletionFormValues) {
  const payload: Record<string, unknown> = {
    username: values.username.trim().toLowerCase(),
    birthDate: values.birthDate,
    phone: values.phone,
  };
  applyStructuredAddressToPayload(payload, values);
  const cpf = values.cpf.replace(/\D/g, "");
  const rg = values.rg.replace(/[^A-Za-z0-9]/g, "");
  if (cpf) payload.cpf = cpf;
  if (rg) payload.rg = rg;
  return payload;
}

export const GOOGLE_COMPLETION_DEFAULTS: GoogleCompletionFormValues = {
  username: "",
  birthDate: "",
  phone: "",
  cpf: "",
  rg: "",
  postalCode: "",
  street: "",
  addressNumber: "",
  complement: "",
  unit: "",
  neighborhood: "",
  city: "",
  state: "MG",
  legalAcceptances: {
    "DOC-03": false,
    "DOC-01": false,
  },
};
