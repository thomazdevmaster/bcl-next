import { isValidCpf } from "@/domains/people/types";
import { isAwaitingApprovalStatus } from "@/domains/users/approval";

export type ProfileSelfEditFields = {
  birthDate: string;
  cpf: string;
  rg: string;
};

export function showSignupCorrectionProfileFields(
  approvalStatus: string | null | undefined,
  hasOpenSignupPendency: boolean,
): boolean {
  return (
    hasOpenSignupPendency || isAwaitingApprovalStatus(approvalStatus ?? "")
  );
}

export function validateAwaitingApprovalProfileFields(
  fields: ProfileSelfEditFields,
): Partial<Record<keyof ProfileSelfEditFields, string>> {
  const errors: Partial<Record<keyof ProfileSelfEditFields, string>> = {};
  const birth = fields.birthDate.trim();
  if (!birth) {
    errors.birthDate = "Informe a data de nascimento.";
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(birth)) {
    errors.birthDate = "Use o formato de data válido.";
  }
  const cpfDigits = fields.cpf.replace(/\D/g, "");
  if (cpfDigits && !isValidCpf(cpfDigits)) {
    errors.cpf = "Informe um CPF válido.";
  }
  const rgValue = fields.rg.replace(/[^A-Za-z0-9]/g, "");
  if (rgValue && (rgValue.length < 5 || rgValue.length > 14)) {
    errors.rg = "Informe um RG válido (5 a 14 caracteres).";
  }
  return errors;
}

export function appendAwaitingApprovalFieldsToPayload(
  payload: Record<string, unknown>,
  fields: ProfileSelfEditFields,
): void {
  payload.birthDate = fields.birthDate.trim();
  const cpf = fields.cpf.replace(/\D/g, "");
  const rg = fields.rg.replace(/[^A-Za-z0-9]/g, "");
  payload.cpf = cpf;
  payload.rg = rg;
}