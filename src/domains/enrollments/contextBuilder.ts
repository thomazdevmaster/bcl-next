import {
  isPersonUnderage,
  personFullName,
  type Person,
} from "@/domains/people/types";

import type { EnrollmentDraftPayload } from "./types";

export type EnrollmentTemplateContext = {
  aluno: Record<string, string>;
  pessoa: Record<string, string>;
  responsavel: Record<string, string>;
  musico: Record<string, string>;
  alunoPerfil: Record<string, string>;
  aluno_instrumentoInteresse: string;
  menor_de_idade: boolean;
};

function formatTemplateDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return value.trim();
  return `${match[3]}/${match[2]}/${match[1]}`;
}

function addressLine(payload: EnrollmentDraftPayload): string {
  return [
    payload.street,
    payload.addressNumber,
    payload.complement,
    payload.neighborhood,
    payload.city,
    payload.state,
    payload.postalCode,
  ]
    .map((value) => value.trim())
    .filter(Boolean)
    .join(", ");
}

export function buildEnrollmentContext(
  payload: EnrollmentDraftPayload,
  options?: {
    guardianPerson?: Pick<
      Person,
      "firstName" | "lastName" | "cpf" | "phone" | "email"
    > | null;
    instrumentName?: string;
  },
): EnrollmentTemplateContext {
  const aluno = {
    nome: payload.fullName.trim(),
    nomeCompleto: payload.fullName.trim(),
    firstName: payload.fullName.trim().split(/\s+/)[0] ?? "",
    lastName: payload.fullName.trim().split(/\s+/).slice(1).join(" "),
    cpf: payload.cpf.trim(),
    rg: payload.rg.trim(),
    nascimento: payload.birthDate,
    dataNascimento: formatTemplateDate(payload.birthDate),
    telefone: payload.phone.trim(),
    email: payload.email.trim(),
    endereco: addressLine(payload),
    logradouro: payload.street.trim(),
    numeroResidencia: payload.addressNumber.trim(),
    bairro: payload.neighborhood.trim(),
    cep: payload.postalCode.trim(),
    cidade: payload.city.trim(),
    uf: payload.state.trim(),
    complemento: payload.complement.trim(),
    unidade: payload.unit.trim(),
    instrumentoInteresse: options?.instrumentName?.trim() ?? "",
  };
  const guardianPerson = options?.guardianPerson;
  const responsavel = {
    nome: guardianPerson
      ? personFullName(guardianPerson)
      : payload.guardian.fullName.trim(),
    cpf: guardianPerson?.cpf ?? "",
    rg: "",
    telefone: guardianPerson?.phone ?? payload.guardian.phone.trim(),
    email: (guardianPerson?.email ?? payload.guardian.email).trim(),
    parentesco: payload.guardianRelationship,
  };
  return {
    aluno,
    pessoa: aluno,
    responsavel,
    musico: {
      naipe: payload.musician.section,
      experiencia: payload.musician.experience,
      voz: payload.musician.defaultVoice,
    },
    alunoPerfil: {
      turma: payload.student.classGroup,
      nivel: payload.student.level,
      matricula: payload.student.enrollmentDate,
    },
    aluno_instrumentoInteresse: options?.instrumentName?.trim() ?? "",
    menor_de_idade: Boolean(
      payload.birthDate && isPersonUnderage(payload.birthDate),
    ),
  };
}

export function flattenEnrollmentFormValues(
  context: EnrollmentTemplateContext,
): Record<string, string | boolean> {
  const values: Record<string, string | boolean> = {
    menor_de_idade: context.menor_de_idade,
    aluno_instrumentoInteresse: context.aluno_instrumentoInteresse,
  };
  const groups: [string, Record<string, string>][] = [
    ["aluno", context.aluno],
    ["pessoa", context.pessoa],
    ["responsavel", context.responsavel],
    ["musico", context.musico],
    ["alunoPerfil", context.alunoPerfil],
  ];
  for (const [prefix, group] of groups) {
    for (const [key, value] of Object.entries(group)) {
      values[`${prefix}.${key}`] = value;
      values[key] = value;
    }
  }
  return values;
}
