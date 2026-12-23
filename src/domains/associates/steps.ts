import type { EnrollmentDraftPayload } from "@/domains/enrollments/types";

export type AssociateRegistrationPayload = EnrollmentDraftPayload & {
  categoryId: string;
  registeredAt: string;
  deferEnrollment: boolean;
  personId?: string | number | null;
  associateId?: string | number | null;
  /** Gravado no rascunho após commit-profiles criar a conta. */
  userAccountCreated?: boolean;
  /** Somente no formulário; não persistir em texto no rascunho. */
  password?: string;
  confirmPassword?: string;
};

export type AssociateSecretaryStepId =
  | "personal"
  | "guardian"
  | "profiles"
  | "summary";

export type AssociateSecretaryStep = {
  id: AssociateSecretaryStepId;
  title: string;
  shortTitle: string;
};

const SECRETARY_STEP_COPY: Record<
  AssociateSecretaryStepId,
  Omit<AssociateSecretaryStep, "id">
> = {
  personal: { title: "Dados pessoais", shortTitle: "Pessoais" },
  guardian: { title: "Responsável", shortTitle: "Responsável" },
  profiles: { title: "Perfis e acesso", shortTitle: "Perfis" },
  summary: { title: "Resumo", shortTitle: "Resumo" },
};

/** Assistente da secretaria: dados → perfis → resumo (vínculo com responsável fica na aba dedicada). */
export function associateSecretaryStepsFor(
  _payload: Pick<AssociateRegistrationPayload, "birthDate">,
): AssociateSecretaryStep[] {
  const ids: AssociateSecretaryStepId[] = ["personal", "profiles", "summary"];
  return ids.map((id) => ({ id, ...SECRETARY_STEP_COPY[id] }));
}

/** Rascunhos antigos podem ter `currentStep = guardian`; mapeia para perfis. */
export function normalizeAssociateSecretaryStepId(
  stepId: string,
): AssociateSecretaryStepId {
  if (stepId === "guardian") return "profiles";
  if (
    stepId === "personal" ||
    stepId === "profiles" ||
    stepId === "summary"
  ) {
    return stepId;
  }
  return "personal";
}

export function shouldCommitPersonalAfterStep(
  currentId: AssociateSecretaryStepId,
  nextId: AssociateSecretaryStepId | undefined,
): boolean {
  if (!nextId) return false;
  return currentId === "personal" && nextId === "profiles";
}