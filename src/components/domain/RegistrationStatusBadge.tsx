import {
  registrationStatusClass,
  registrationStatusLabel,
} from "@/domains/people/registrationStatus";

interface RegistrationStatusBadgeProps {
  value: unknown;
}

export function RegistrationStatusBadge({ value }: RegistrationStatusBadgeProps) {
  const label = registrationStatusLabel(value);
  if (label === "—") return <span className="text-[var(--muted)]">—</span>;
  return (
    <span
      className={`inline-flex min-h-7 max-w-full items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${registrationStatusClass(value)}`}
    >
      {label}
    </span>
  );
}