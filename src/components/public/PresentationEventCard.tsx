import Image from "next/image";
import Link from "next/link";

import type { Presentation } from "@/domains/presentations/types";
import type { EntityId } from "@/domains/shared";
import {
  formatPresentationWhen,
  presentationDateParts,
  presentationIsParticipantOnly,
} from "@/lib/publicPortal";

import { CancelledPresentationBadge } from "./CancelledPresentationBadge";
import { CompactPresentationEventCard } from "./CompactPresentationEventCard";
import { PresentationTypeBadge } from "./PresentationTypeBadge";

interface PresentationEventCardProps {
  event: Presentation;
  compact?: boolean;
  featured?: boolean;
  layout?: "default" | "home";
  /** Substitui o link padrão “Ver detalhes” (ex.: prévia com ?voltar= na gestão). */
  detailsHref?: string;
}

export function PresentationEventCard({
  event,
  compact = false,
  featured = false,
  layout = "default",
  detailsHref,
}: PresentationEventCardProps) {
  if (compact && featured && layout === "home") {
    return <HomeFeaturedEventCard event={event} />;
  }

  if (compact) {
    return <CompactPresentationEventCard event={event} layout={layout} />;
  }

  return <FullPresentationEventCard event={event} detailsHref={detailsHref} />;
}

function HomeFeaturedEventCard({ event }: { event: Presentation }) {
  const when = presentationDateParts(event.startsAt);

  return (
    <Link
      href={`/agenda/${event.id}`}
      className="group grid min-h-11 overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--card)] no-underline shadow-[var(--shadow-soft)] hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ring)] md:grid-cols-[minmax(11rem,0.72fr)_minmax(0,1.28fr)]"
    >
      <div className="relative min-h-44 bg-[var(--accent)] md:min-h-72">
        {event.coverUrl ? (
          <Image
            src={event.coverUrl}
            alt=""
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            sizes="(max-width: 768px) 100vw, 40vw"
          />
        ) : (
          <div className="flex h-full min-h-44 flex-col items-center justify-center px-4 text-[var(--color-brand-strong)] md:min-h-72">
            <p className="text-sm font-bold uppercase tracking-[0.16em]">
              {when.month}
            </p>
            <p className="text-6xl font-extrabold leading-none tracking-tight">
              {when.day}
            </p>
            <p className="mt-2 text-base font-semibold">{when.time}</p>
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-col justify-center p-5 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--color-brand-strong)]">
          Próximo compromisso
        </p>
        <p className="mt-3 text-sm font-medium text-[var(--foreground)]">
          {formatPresentationWhen(event.startsAt)}
        </p>
        <h3 className="mt-2 text-2xl font-semibold leading-tight tracking-tight text-[var(--foreground)] group-hover:text-[var(--color-brand-strong)] sm:text-3xl">
          {event.title}
        </h3>
        <p className="mt-2 text-base text-[var(--muted)]">{event.venue}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <PresentationTypeBadge eventType={event.eventType} />
          <CancelledPresentationBadge event={event} />
        </div>
        <span className="mt-6 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-[var(--color-brand-strong)]">
          Ver na agenda
          <span
            className="material-icons text-lg transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
            aria-hidden
          >
            arrow_forward
          </span>
        </span>
      </div>
    </Link>
  );
}

function FullPresentationEventCard({
  event,
  detailsHref: detailsHrefProp,
}: {
  event: Presentation;
  detailsHref?: string;
}) {
  const detailsHref = detailsHrefProp ?? `/agenda/${event.id}`;

  return (
    <article className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-soft)]">
      {event.coverUrl ? (
        <div className="relative h-44 w-full">
          <Image
            src={event.coverUrl}
            alt=""
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </div>
      ) : null}
      <div className="p-6">
        <p className="text-sm font-medium text-[var(--color-brand-strong)]">
          {formatPresentationWhen(event.startsAt)}
        </p>
        <h2 className="mt-1 text-2xl font-semibold text-[var(--foreground)]">
          {event.title}
        </h2>
        <p className="mt-1 text-[var(--muted)]">{event.venue}</p>
        {event.description ? (
          <p className="mt-3 leading-relaxed text-[var(--foreground)]">
            {event.description}
          </p>
        ) : null}
        <div className="mt-4 flex flex-col items-start gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <PresentationTypeBadge eventType={event.eventType} />
            <CancelledPresentationBadge event={event} />
            {presentationIsParticipantOnly(event) ? (
              <span className="inline-flex min-h-8 items-center rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-3 text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
                Interno
              </span>
            ) : null}
          </div>
          <Link
            href={detailsHref}
            className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-[var(--color-brand-strong)] no-underline hover:underline"
            aria-disabled={
              isPlaceholderPresentationId(event.id) && !detailsHrefProp
                ? true
                : undefined
            }
          >
            Ver detalhes
            <span className="material-icons text-base" aria-hidden>
              arrow_forward
            </span>
          </Link>
        </div>
      </div>
    </article>
  );
}

function isPlaceholderPresentationId(id: EntityId): boolean {
  const parsed = typeof id === "number" ? id : Number.parseInt(String(id), 10);
  return !Number.isFinite(parsed) || parsed <= 0;
}
