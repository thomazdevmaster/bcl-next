import { z } from "zod";

import { hasValidPhoneNumber } from "@/domains/people/formatting";
import { structuredAddressZodShape } from "@/domains/people/structuredAddress";
import { isValidCpf } from "@/domains/people/types";

import type { MaritalStatus } from "../types";

const maritalStatusValues = [
  "",
  "solteiro",
  "casado",
  "uniao_estavel",
  "divorciado",
  "viuvo",
  "outro",
] as const;

const todayIsoDate = () => new Date().toISOString().slice(0, 10);

const validPastOrTodayDate = (value: string) => {
  if (!value) return true;
  const parsed = new Date(`${value}T00:00:00`);
  return !Number.isNaN(parsed.getTime()) && value <= todayIsoDate();
};

const validRg = (value: string) => {
  const normalized = value.replace(/[^A-Za-z0-9]/g, "");
  return normalized.length >= 5 && normalized.length <= 14;
};

export const associatePersonalFieldSchema = z.object({
  firstName: z.string().trim().min(1, "Informe o nome."),
  lastName: z.string().trim().min(1, "Informe o sobrenome."),
  birthDate: z
    .string()
    .refine(
      validPastOrTodayDate,
      "Informe uma data de nascimento válida e não futura.",
    ),
  cpf: z.string(),
  rg: z.string(),
  photoUrl: z.string(),
  maritalStatus: z.enum(maritalStatusValues),
  profession: z.string(),
  phone: z
    .string()
    .refine(hasValidPhoneNumber, "Informe um telefone com DDD."),
  email: z
    .string()
    .trim()
    .refine(
      (value) => !value || z.email().safeParse(value).success,
      "Informe um e-mail válido.",
    ),
  address: z.string(),
  ...structuredAddressZodShape,
  notes: z.string(),
});

export const associatesCrudFormSchema = associatePersonalFieldSchema
  .extend({
    resource: z.literal("associates"),
    id: z.union([z.string(), z.number()]).optional(),
    registeredAt: z
      .string()
      .refine(
        (value) => !value || validPastOrTodayDate(value),
        "A data de cadastro não pode estar no futuro.",
      ),
    categoryId: z.string(),
    status: z.enum(["", "active", "inactive"]),
    wantsUser: z.boolean(),
    enrollmentNumber: z.string(),
  })
  .superRefine((values, context) => {
    const cpf = values.cpf.trim();
    if (cpf && !isValidCpf(cpf)) {
      context.addIssue({
        code: "custom",
        path: ["cpf"],
        message: "Informe um CPF válido.",
      });
    }
    const rg = values.rg.trim();
    if (rg && !validRg(rg)) {
      context.addIssue({
        code: "custom",
        path: ["rg"],
        message: "O RG deve ter entre 5 e 14 caracteres.",
      });
    }
    if (!values.categoryId.trim()) {
      context.addIssue({
        code: "custom",
        path: ["categoryId"],
        message: "Selecione a categoria.",
      });
    }
    if (!values.status) {
      context.addIssue({
        code: "custom",
        path: ["status"],
        message: "Selecione o status.",
      });
    }
    if (!values.registeredAt.trim()) {
      context.addIssue({
        code: "custom",
        path: ["registeredAt"],
        message: "Informe a data de cadastro.",
      });
    }
  });

export type AssociatesCrudFormValues = z.infer<typeof associatesCrudFormSchema>;

export type AssociateSelfServiceMaritalStatus = MaritalStatus | "";