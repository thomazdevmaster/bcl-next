import { isPersonUnderage } from "@/domains/people/types";

import type { EnrollmentDraftPayload, EnrollmentStepId } from "./types";

export type EnrollmentStep = {
  id: EnrollmentStepId;
  title: string;
  shortTitle: string;
};

const STEP_COPY: Record<EnrollmentStepId, Omit<EnrollmentStep, "id">> = {
  associate: { title: "Associado", shortTitle: "Associado" },
  personal: { title: "Dados pessoais", shortTitle: "Pessoais" },
  guardian: { title: "Responsável", shortTitle: "Responsável" },
  musician: { title: "Dados de músico", shortTitle: "Músico" },
  student: { title: "Dados de aluno", shortTitle: "Aluno" },
  user: { title: "Usuário", shortTitle: "Usuário" },
  documents: { title: "Documentos", shortTitle: "Documentos" },
};

/** Nova matrícula: só associado existente + documentos. */
export function enrollmentLinkStepsFor(): EnrollmentStep[] {
  return (["associate", "documents"] as EnrollmentStepId[]).map((id) => ({
    id,
    ...STEP_COPY[id],
  }));
}

export function enrollmentStepsFor(
  payload: Pick<
    EnrollmentDraftPayload,
    "birthDate" | "isMusician" | "isStudent" | "createUser"
  >,
): EnrollmentStep[] {
  const ids: EnrollmentStepId[] = ["personal"];
  if (payload.birthDate && isPersonUnderage(payload.birthDate)) {
    ids.push("guardian");
  }
  if (payload.isMusician) ids.push("musician");
  if (payload.isStudent) ids.push("student");
  if (payload.createUser) ids.push("user");
  ids.push("documents");
  return ids.map((id) => ({ id, ...STEP_COPY[id] }));
}
