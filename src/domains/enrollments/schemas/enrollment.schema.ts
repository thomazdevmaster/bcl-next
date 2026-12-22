import { z } from "zod";

import { hasValidPhoneNumber } from "@/domains/people/formatting";
import { personFullNameSchema } from "@/domains/people/personName";
import { structuredAddressZodShape } from "@/domains/people/structuredAddress";
import { isPersonUnderage, isValidCpf } from "@/domains/people/types";
import { isValidUsername } from "@/domains/users/username";

const dateIsValidAndNotFuture = (value: string) => {
  const parsed = z.iso.date().safeParse(value);
  return parsed.success && new Date(`${value}T00:00:00`) <= new Date();
};

const enrollmentPersonalFieldsSchema = z.object({
  existingPersonId: z.string(),
  fullName: personFullNameSchema,
  birthDate: z
    .string()
    .refine(
      dateIsValidAndNotFuture,
      "Informe uma data de nascimento válida e não futura.",
    ),
  phone: z.string().refine(hasValidPhoneNumber, "Informe um telefone com DDD."),
  email: z
    .string()
    .trim()
    .refine(
      (value) => !value || z.email().safeParse(value).success,
      "Informe um e-mail válido.",
    ),
  cpf: z
    .string()
    .refine(
      (value) => !value.trim() || isValidCpf(value),
      "Informe um CPF válido.",
    ),
  rg: z.string(),
  isMusician: z.boolean(),
  isStudent: z.boolean(),
  createUser: z.boolean(),
  ...structuredAddressZodShape,
});

/** Cadastro só de associado (matrícula depois): não exige músico, aluno ou usuário. */
export const associateRegistrationPersonalStepSchema =
  enrollmentPersonalFieldsSchema;

export const enrollmentPersonalStepSchema =
  enrollmentPersonalFieldsSchema.superRefine((values, context) => {
    if (!values.isMusician && !values.isStudent && !values.createUser) {
      context.addIssue({
        code: "custom",
        path: ["isStudent"],
        message: "Marque aluno, músico ou usuário para concluir a matrícula.",
      });
    }
  });

export const enrollmentGuardianStepSchema = z
  .object({
    guardianId: z.string(),
    guardianRelationship: z.string(),
    guardian: z.object({
      fullName: z.string(),
      birthDate: z.string(),
      phone: z.string(),
      email: z.string(),
    }),
  })
  .superRefine((values, context) => {
    if (!values.guardianRelationship) {
      context.addIssue({
        code: "custom",
        path: ["guardianRelationship"],
        message: "Selecione o parentesco.",
      });
    }
    if (values.guardianId) return;
    const fullNameResult = personFullNameSchema.safeParse(values.guardian.fullName);
    if (!fullNameResult.success) {
      context.addIssue({
        code: "custom",
        path: ["guardian", "fullName"],
        message:
          fullNameResult.error.issues[0]?.message ??
          "Informe o nome completo do responsável.",
      });
    }
    if (!values.guardian.birthDate) {
      context.addIssue({
        code: "custom",
        path: ["guardian", "birthDate"],
        message: "Informe a data de nascimento do responsável.",
      });
    } else if (
      !dateIsValidAndNotFuture(values.guardian.birthDate) ||
      isPersonUnderage(values.guardian.birthDate)
    ) {
      context.addIssue({
        code: "custom",
        path: ["guardian", "birthDate"],
        message: "O responsável precisa ser maior de idade.",
      });
    }
    if (!hasValidPhoneNumber(values.guardian.phone)) {
      context.addIssue({
        code: "custom",
        path: ["guardian", "phone"],
        message: "Informe um telefone com DDD.",
      });
    }
  });

export const enrollmentMusicianStepSchema = z.object({
  musician: z.object({
    section: z.string().min(1, "Selecione o naipe."),
    experience: z.enum(
      ["less_than_1", "from_1_to_3", "from_3_to_5", "more_than_5"],
      { error: "Selecione o tempo de experiência." },
    ),
    defaultVoice: z.enum(["1", "2", "3", "4"], {
      error: "Selecione a voz padrão.",
    }),
    ownInstrument: z.boolean(),
    joinedAt: z.string(),
    playedInstrumentId: z.string().min(1, "Selecione o instrumento que toca."),
  }),
});

export const enrollmentStudentStepSchema = z.object({
  student: z.object({
    enrollmentDate: z
      .string()
      .refine(dateIsValidAndNotFuture, "Informe a data de matrícula."),
    classGroup: z.string(),
    level: z.enum(["1", "2", "3", "4", "5"], {
      error: "Selecione o nível do aluno.",
    }),
  }),
});

export const enrollmentUserStepSchema = z
  .object({
    username: z.string(),
    roles: z.array(z.enum(["musico", "aluno", "socio", "amigos"])),
  })
  .superRefine((values, context) => {
    if (values.username && !isValidUsername(values.username)) {
      context.addIssue({
        code: "custom",
        path: ["username"],
        message:
          "Use de 3 a 60 caracteres: letras minúsculas, números, ponto, hífen ou _.",
      });
    }
    if (values.roles.length === 0) {
      context.addIssue({
        code: "custom",
        path: ["roles"],
        message: "Selecione ao menos um papel.",
      });
    }
  });

export type EnrollmentRequiredDocumentChoice = {
  id: number;
  name: string;
  required: boolean;
  minorOnly: boolean;
  active: boolean;
  templateId: number | null;
};

export function enrollmentDocumentsStepSchema(
  documents: readonly EnrollmentRequiredDocumentChoice[],
  birthDate: string,
) {
  return z
    .object({
      selectedDocumentIds: z.array(z.number()),
    })
    .superRefine((values, context) => {
      const minor = Boolean(birthDate && isPersonUnderage(birthDate));
      for (const document of documents) {
        if (!document.active) continue;
        if (document.minorOnly && !minor) continue;
        const selected = values.selectedDocumentIds.includes(document.id);
        if (document.required && !selected) {
          context.addIssue({
            code: "custom",
            path: ["selectedDocumentIds"],
            message: `Marque o documento obrigatório: ${document.name}.`,
          });
        }
        if (selected && document.templateId == null) {
          context.addIssue({
            code: "custom",
            path: ["selectedDocumentIds"],
            message: `Vincule um template ao documento ${document.name}.`,
          });
        }
      }
    });
}

export const enrollmentRequiredDocumentCreateSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, "Informe o código do documento.")
    .max(80, "O código pode ter no máximo 80 caracteres."),
  name: z
    .string()
    .trim()
    .min(1, "Informe o nome do documento.")
    .max(160, "O nome pode ter no máximo 160 caracteres."),
  description: z.string(),
  signatureRequired: z.boolean(),
});

export type EnrollmentRequiredDocumentCreateValues = z.infer<
  typeof enrollmentRequiredDocumentCreateSchema
>;

export type EnrollmentPersonalStepValues = z.infer<
  typeof enrollmentPersonalStepSchema
>;
