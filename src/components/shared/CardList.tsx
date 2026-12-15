import type { ReactNode } from "react";

export function CardList({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <ul
      className={`divide-y divide-[var(--border)] overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-soft)] ${className}`}
    >
      {children}
    </ul>
  );
}

export function CardListItem({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <li className={`space-y-3 p-4 sm:p-5 ${className}`}>{children}</li>
  );
}