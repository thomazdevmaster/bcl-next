import type { AdministrativeCompletionStatus } from "@/domains/users/administrativeCompletion";

const BADGE_BY_STATUS: Record<
  AdministrativeCompletionStatus,
  { label: string; className: string }
> = {
  incomplete: {
    label: "Cadastro incompleto",
    className:
      "border-[var(--warning)]/40 bg-[var(--warning)]/10 text-[var(--warning)]",
  },
  complete: {
    label: "Completo",
    className:
      "border-[var(--success)]/40 bg-[var(--success)]/10 text-[var(--success)]",
  },
  unverified: {
    label: "Não foi possível verificar",
    className:
      "border-[var(--border)] bg-[var(--accent)] text-[var(--muted)]",
  },
};

export function AdministrativeCompletionBadge({
  status,
}: {
  status: AdministrativeCompletionStatus;
}) {
  const badge = BADGE_BY_STATUS[status];
  return (
    <span
      className={`inline-flex min-h-8 max-w-full items-center rounded-full border px-3 py-1 text-xs font-semibold ${badge.className}`}
    >
      {badge.label}
    </span>
  );
}