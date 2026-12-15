import type { ReactNode } from "react";

export function InfoCallout({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-[color-mix(in_srgb,var(--primary)_32%,var(--border))] bg-[color-mix(in_srgb,var(--primary)_10%,var(--card))] p-3 text-sm leading-6 text-[var(--foreground)] ${className}`}
    >
      {children}
    </div>
  );
}