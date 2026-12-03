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
      return "bg-emerald-500/15 text-emerald-800 dark:text-emerald-200";
    case "expiring":
      return "bg-amber-500/15 text-amber-900 dark:text-amber-100";
    case "expired":
      return "bg-red-500/15 text-red-800 dark:text-red-200";
    case "inactive":
      return "bg-zinc-500/15 text-zinc-700 dark:text-zinc-200";
    default:
      return "bg-[var(--card-secondary)] text-[var(--muted)]";
  }
}