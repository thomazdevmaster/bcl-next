import Link from "next/link";
import type { ReactNode } from "react";

import {
  communityStoriesGestaoPageClass,
  communityStoriesPortalPageClass,
  communityStoryActionBarClass,
  communityStoryFormCancelButtonClass,
  communityStoryFormSubmitButtonClass,
  communityStoryInlineLinkClass,
} from "./communityStoryCardStyles";

export function CommunityStoriesPortalPage({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`${communityStoriesPortalPageClass} ${className}`}>
      {children}
    </div>
  );
}

export function CommunityStoriesGestaoPage({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`${communityStoriesGestaoPageClass} p-4 md:p-6 ${className}`}>
      {children}
    </div>
  );
}

export function CommunityStoriesBackLink({
  href,
  children,
  className = "mb-6",
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`${className} inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-[var(--color-brand-strong)] no-underline transition-colors hover:text-[var(--portal-link)] hover:underline`}
    >
      <span className="material-icons text-lg" aria-hidden>
        arrow_back
      </span>
      {children}
    </Link>
  );
}

export function CommunityStoriesInlineLink({
  href,
  children,
  className = "",
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link href={href} className={`${communityStoryInlineLinkClass} ${className}`}>
      {children}
    </Link>
  );
}

export function CommunityStoriesActionBar({
  summary,
  actions,
  className = "",
}: {
  summary: ReactNode;
  actions: ReactNode;
  className?: string;
}) {
  return (
    <div className={`${communityStoryActionBarClass} ${className}`}>
      <div className="min-w-0 text-sm font-medium text-[var(--foreground)]">
        {summary}
      </div>
      <div className="flex flex-col gap-2 sm:flex-row sm:shrink-0">{actions}</div>
    </div>
  );
}

export function CommunityStoriesGestaoHeader({
  title,
  description,
  backHref,
  backLabel,
}: {
  title: string;
  description?: string;
  backHref?: string;
  backLabel?: string;
}) {
  return (
    <header className="flex flex-col gap-4 border-b border-[var(--border)] pb-6">
      {backHref && backLabel ? (
        <CommunityStoriesBackLink href={backHref} className="mb-0">
          {backLabel}
        </CommunityStoriesBackLink>
      ) : null}
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--portal-link)]">
          Relatos da comunidade
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--foreground)] md:text-3xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
            {description}
          </p>
        ) : null}
      </div>
    </header>
  );
}

export function CommunityStoriesFormActions({
  cancelHref,
  cancelLabel = "Cancelar",
  submitLabel,
  submitting = false,
  submitDisabled = false,
  draftLabel,
  onSaveDraft,
  savingDraft = false,
}: {
  cancelHref: string;
  cancelLabel?: string;
  submitLabel: string;
  submitting?: boolean;
  submitDisabled?: boolean;
  draftLabel?: string;
  onSaveDraft?: () => void;
  savingDraft?: boolean;
}) {
  const busy = submitting || savingDraft;
  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:flex-wrap sm:justify-end">
      <Link href={cancelHref} className={communityStoryFormCancelButtonClass}>
        {cancelLabel}
      </Link>
      {onSaveDraft && draftLabel ? (
        <button
          type="button"
          disabled={submitDisabled || busy}
          className={communityStoryFormCancelButtonClass}
          onClick={onSaveDraft}
        >
          {savingDraft ? "Salvando…" : draftLabel}
        </button>
      ) : null}
      <button
        type="submit"
        disabled={submitDisabled || busy}
        className={communityStoryFormSubmitButtonClass}
      >
        {submitting ? "Aguarde…" : submitLabel}
      </button>
    </div>
  );
}

export function CommunityStoriesAlert({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      role="alert"
      className={`text-sm text-[var(--destructive)] ${className}`}
    >
      {children}
    </p>
  );
}