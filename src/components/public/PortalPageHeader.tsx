import type { ReactNode } from 'react';

interface PortalPageHeaderProps {
  eyebrow?: string;
  /** `accent` usa cor de destaque legível no claro e no escuro. */
  eyebrowTone?: 'muted' | 'accent';
  title: string;
  description?: string;
  actions?: ReactNode;
}

export function PortalPageHeader({
  eyebrow = 'Portal',
  eyebrowTone = 'muted',
  title,
  description,
  actions,
}: PortalPageHeaderProps) {
  const eyebrowClass =
    eyebrowTone === 'accent'
      ? 'text-xs font-semibold uppercase tracking-[0.2em] text-[var(--portal-link)]'
      : 'text-xs font-medium uppercase tracking-[0.2em] text-[var(--muted)]';

  return (
    <header className="flex flex-col gap-4 border-b border-[var(--border)] pb-8 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <p className={eyebrowClass}>{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--foreground)] md:text-4xl">
          {title}
        </h1>
        {description ? <p className="mt-3 text-base leading-relaxed text-[var(--muted)]">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap gap-2">{actions}</div> : null}
    </header>
  );
}
