import Image from "next/image";
import Link from "next/link";

import { PageThemeAudio } from "@/components/public/PageThemeAudio";
import { CancelledPresentationBadge } from "@/components/public/CancelledPresentationBadge";
import { PresentationTypeBadge } from "@/components/public/PresentationTypeBadge";
import type { Presentation } from "@/domains/presentations/types";
import { agendaEventBackLink } from "@/lib/safeReturnPath";
import {
  formatPresentationWhen,
  presentationDateParts,
  presentationIsParticipantOnly,
} from "@/lib/publicPortal";

export function AgendaEventView({
  event,
  returnPath,
}: {
  event: Presentation;
  returnPath?: string | null;
}) {
  const when = presentationDateParts(event.startsAt);
  const internalOnly = presentationIsParticipantOnly(event);
  const back = agendaEventBackLink(returnPath);

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 pb-28 sm:py-10">
      <PageThemeAudio src={event.themeAudioUrl} />
      <Link
        href={back.href}
        className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-[var(--color-brand-strong)] no-underline hover:underline"
      >
        <span className="material-icons text-base" aria-hidden>
          arrow_back
        </span>
        {back.label}
      </Link>

      <article className="mt-6 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-soft)]">
        {event.coverUrl ? (
          <div className="flex w-full items-center justify-center bg-[var(--accent)]">
            <Image
              src={event.coverUrl}
              alt=""
              width={1600}
              height={900}
              className="h-auto w-full max-h-[min(80dvh,40rem)] object-contain"
              sizes="(max-width: 768px) 100vw, 768px"
              priority
            />
          </div>
        ) : (
          <div className="flex h-44 flex-col items-center justify-center bg-[var(--accent)] text-[var(--color-brand-strong)] sm:h-56">
            <p className="text-sm font-bold uppercase tracking-[0.16em]">
              {when.month}
            </p>
            <p className="text-6xl font-extrabold leading-none tracking-tight">
              {when.day}
            </p>
            <p className="mt-2 text-base font-semibold">{when.time}</p>
          </div>
        )}
        <div className="p-6 sm:p-8">
          <p className="text-sm font-medium text-[var(--color-brand-strong)]">
            {formatPresentationWhen(event.startsAt)}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--foreground)]">
            {event.title}
          </h1>
          <p className="mt-2 text-[var(--muted)]">{event.venue}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <PresentationTypeBadge eventType={event.eventType} />
            <CancelledPresentationBadge event={event} />
            {internalOnly ? (
              <span className="inline-flex min-h-8 items-center rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-3 text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
                Interno
              </span>
            ) : null}
          </div>
          {event.cancellationReason?.trim() &&
          event.status === "cancelled" ? (
            <div
              className="mt-4 rounded-xl border border-[var(--destructive)]/30 bg-[var(--destructive)]/5 p-4 text-sm text-[var(--foreground)]"
              role="status"
            >
              <p className="font-semibold text-[var(--destructive)]">
                Evento cancelado
              </p>
              <p className="mt-2 whitespace-pre-wrap leading-relaxed">
                {event.cancellationReason.trim()}
              </p>
            </div>
          ) : null}
          {event.description ? (
            <p className="mt-4 leading-relaxed text-[var(--foreground)]">
              {event.description}
            </p>
          ) : null}
        </div>
      </article>
    </div>
  );
}