import { statusBadgeClass } from "@/components/shared/statusBadgeTone";

/**
 * Status de renovação do cadastro (pessoa = associado).
 * Calculado pela API a partir de `people.updated_at` (fuso America/Sao_Paulo).
 */
export const REGISTRATION_STATUS_VALUES = [
  "active",
  "expiring",
  "expired",
  "inactive",
] as const;

export type RegistrationStatus = (typeof REGISTRATION_STATUS_VALUES)[number];

export const REGISTRATION_STATUS_LABELS: Record<RegistrationStatus, string> = {
  active: "Ativo",
  expiring: "A expirar",
  expired: "Expirado",
  inactive: "Inativo",
};

export function registrationStatusLabel(value: unknown): string {
  const key = String(value ?? "") as RegistrationStatus;
  return REGISTRATION_STATUS_LABELS[key] ?? "—";
}

export function needsRegistrationRenewalStatus(value: unknown): boolean {
  const key = String(value ?? "");
  return key === "expiring" || key === "expired" || key === "inactive";
}

export function registrationStatusClass(value: unknown): string {
  const key = String(value ?? "");
  switch (key) {
    case "active":
      return statusBadgeClass("emerald");
    case "expiring":
      return statusBadgeClass("amber");
    case "expired":
      return statusBadgeClass("red");
    case "inactive":
      return statusBadgeClass("neutral");
    default:
      return statusBadgeClass("muted");
  }
}