import type { ReactNode } from "react";

const toneClass = {
  neutral:
    "border border-[var(--border)] bg-[var(--card-secondary)] text-[var(--muted)]",
  brand:
    "border border-[color-mix(in_srgb,var(--primary)_40%,var(--border))] bg-[color-mix(in_srgb,var(--primary)_14%,var(--card))] text-[var(--home-accent-text)]",
  success:
    "border border-[color-mix(in_srgb,var(--success)_42%,var(--border))] bg-[color-mix(in_srgb,var(--success)_14%,var(--card))] text-[var(--success)]",
  warning:
    "border border-[color-mix(in_srgb,var(--warning)_45%,var(--border))] bg-[color-mix(in_srgb,var(--warning)_16%,var(--card))] text-[var(--warning)]",
  danger:
    "border border-[color-mix(in_srgb,var(--destructive)_40%,var(--border))] bg-[color-mix(in_srgb,var(--destructive)_12%,var(--card))] text-[var(--destructive)]",
} as const;

export type StatusPillTone = keyof typeof toneClass;

export function StatusPill({
  tone = "neutral",
  children,
  className = "",
}: {
  tone?: StatusPillTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex min-h-7 max-w-full items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${toneClass[tone]} ${className}`}
    >
      {children}
    </span>
  );
}