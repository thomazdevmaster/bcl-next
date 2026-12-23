import { fullNameFormValueFromItem } from "@/domains/people/personName";

import type { AssociateSecretaryStepId } from "./steps";

const STEP_LABEL: Record<AssociateSecretaryStepId, string> = {
  personal: "Dados pessoais",
  guardian: "Responsável",
  profiles: "Perfis e acesso",
  summary: "Resumo",
};

export type AssociateRegistrationDraftListItem = {
  id: number;
  status: string;
  enrollmentNumber: string;
  currentStep: string;
  updatedAt?: string;
  payload: Record<string, unknown>;
};

export function associateRegistrationDraftStepLabel(step: string): string {
  const key = step as AssociateSecretaryStepId;
  return STEP_LABEL[key] ?? step;
}

export function associateRegistrationDraftDisplayName(
  payload: Record<string, unknown>,
): string {
  return fullNameFormValueFromItem(payload) || "Sem nome ainda";
}

export function associateRegistrationDraftHasAssociate(
  payload: Record<string, unknown>,
): boolean {
  const id = payload.associateId;
  if (typeof id === "number" && id > 0) return true;
  if (typeof id === "string" && id.trim() !== "" && id !== "0") return true;
  return false;
}