import type { ReactNode } from "react";

export function DestructiveAlert({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      role="alert"
      className={`rounded-xl border border-[color-mix(in_srgb,var(--destructive)_38%,var(--border))] bg-[color-mix(in_srgb,var(--destructive)_12%,var(--card))] p-3 text-sm leading-6 text-[var(--destructive)] ${className}`}
    >
      {children}
    </p>
  );
}