"use client";

import Image from "next/image";
import Link from "next/link";

import { PublicSectionHeading } from "@/components/public/PublicSectionHeading";
import { CancelledPresentationBadge } from "@/components/public/CancelledPresentationBadge";
import type { FeedSection } from "@/domains/homepage/types";
import type { Presentation } from "@/domains/presentations/types";
import {
  formatAgendaTimelineWhen,
  groupPresentationsByMonth,
} from "@/lib/publicPortal";

interface HomeAgendaTimelineProps {
  section: Extract<FeedSection, { type: "timeline" }>;
  events: Presentation[];
  loading: boolean;
  className: string;
}

const SPINE_LEFT_MOBILE = "left-[1.125rem]";
const SPINE_LEFT_DESKTOP = "sm:left-1/2 sm:-translate-x-1/2";

export function HomeAgendaTimeline({
  section,
  events,
  loading,
  className,
}: HomeAgendaTimelineProps) {
  const monthGroups = groupPresentationsByMonth(events);

  return (
    <section data-home-section="timeline" className={className}>
      <PublicSectionHeading
        title={section.title}
        description={section.description}
        href="/agenda"
        linkLabel={section.linkLabel}
      />
      {loading ? (
        <p
          role="status"
          className="mx-auto max-w-3xl rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 text-[var(--muted)]"
        >
          Carregando agenda…
        </p>
      ) : events.length === 0 ? (
        <div className="mx-auto max-w-3xl rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)] p-8 text-center">
          <p className="text-[var(--muted)]">
            Nenhum evento público agendado no momento.
          </p>
        </div>
      ) : (
        <div
          data-home-timeline="true"
          className="relative mx-auto w-full max-w-3xl px-2 sm:px-4"
        >
          <span
            aria-hidden
            data-home-timeline-spine="true"
            className={`pointer-events-none absolute top-0 bottom-0 w-px bg-[var(--border)] ${SPINE_LEFT_MOBILE} ${SPINE_LEFT_DESKTOP}`}
          />
          {monthGroups.map((group, groupIndex) => (
            <div key={group.monthLabel} className={groupIndex > 0 ? "mt-2" : ""}>
              <MonthMarker label={group.monthLabel} />
              <ol className="m-0 list-none p-0" aria-labelledby={`home-timeline-month-${monthSlug(group.monthLabel)}`}>
                {group.events.map((event) => (
                  <TimelineItem key={event.id} event={event} />
                ))}
              </ol>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function monthSlug(label: string): string {
  return label.replace(/\s+/g, "-").toLowerCase();
}

function MonthMarker({ label }: { label: string }) {
  const slug = monthSlug(label);
  return (
    <div className="relative grid grid-cols-1 items-center py-6 sm:grid-cols-[minmax(0,1fr)_2.25rem_minmax(0,1fr)] sm:py-8">
      <p
        id={`home-timeline-month-${slug}`}
        className="pl-10 text-left text-sm font-medium text-[var(--foreground)] sm:col-start-1 sm:pl-0 sm:pr-6 sm:text-right sm:text-base"
      >
        {label}
      </p>
      <span
        aria-hidden
        className={`absolute top-1/2 z-10 h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--color-brand)] sm:static sm:col-start-2 sm:mx-auto sm:h-10 sm:w-10 sm:translate-x-0 sm:translate-y-0 ${SPINE_LEFT_MOBILE} ${SPINE_LEFT_DESKTOP}`}
      />
    </div>
  );
}

function TimelineItem({ event }: { event: Presentation }) {
  const whenLabel = formatAgendaTimelineWhen(event.startsAt);
  const detailHref = `/agenda/${event.id}`;

  return (
    <li className="relative pb-8 last:pb-4 sm:grid sm:grid-cols-[minmax(0,1fr)_2.25rem_minmax(0,1fr)] sm:items-center sm:pb-10">
      <span
        aria-hidden
        className={`absolute top-3 z-10 h-4 w-4 -translate-x-1/2 rounded-full border-2 border-white bg-[var(--background)] sm:hidden ${SPINE_LEFT_MOBILE}`}
      />

      <div className="min-w-0 pl-10 sm:col-start-1 sm:pl-0 sm:pr-6 sm:text-right">
        <p className="text-sm font-semibold text-[var(--color-brand-strong)]">
          {whenLabel}
        </p>
        <Link
          href={detailHref}
          className="group mt-1 block min-h-11 no-underline"
        >
          <h3 className="text-base font-bold leading-snug text-[var(--foreground)] transition group-hover:text-[var(--color-brand-strong)] sm:text-lg">
            {event.title}
          </h3>
        </Link>
        {event.venue ? (
          <p className="mt-2 flex items-center gap-1 text-sm text-[var(--muted)] sm:justify-end">
            <span
              className="material-icons text-base text-[var(--color-brand-strong)]"
              aria-hidden
            >
              place
            </span>
            <span>{event.venue}</span>
          </p>
        ) : null}
        <div className="mt-2 flex flex-wrap gap-1.5 sm:justify-end">
          <CancelledPresentationBadge event={event} />
        </div>
      </div>

      <div className="hidden justify-center sm:col-start-2 sm:row-start-1 sm:flex">
        <span
          aria-hidden
          className="relative z-10 hidden h-[1.125rem] w-[1.125rem] shrink-0 rounded-full border-2 border-white bg-[var(--background)] sm:inline-block"
        />
      </div>

      <div className="relative mt-4 min-w-0 pl-10 sm:col-start-3 sm:row-start-1 sm:mt-0 sm:pl-6">
        <span
          aria-hidden
          className="absolute -left-6 top-1/2 hidden h-px w-6 -translate-y-1/2 bg-[var(--border)] sm:block"
        />
        <TimelineCover event={event} href={detailHref} />
      </div>
    </li>
  );
}

function TimelineCover({
  event,
  href,
}: {
  event: Presentation;
  href: string;
}) {
  const type = event.eventType;

  return (
    <Link
      href={href}
      className="group relative mx-auto block min-h-11 w-full max-w-[17.5rem] overflow-hidden rounded-2xl bg-[var(--color-ink)] shadow-[var(--shadow-soft)] sm:mx-0 sm:max-w-[20rem]"
    >
      <div className="relative aspect-[5/3] w-full min-h-[6.75rem] sm:min-h-[6.5rem]">
        {event.coverUrl ? (
          <Image
            src={event.coverUrl}
            alt=""
            fill
            className="object-cover transition duration-300 group-hover:scale-[1.02] motion-reduce:transition-none"
            sizes="(max-width: 640px) 280px, 20rem"
          />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center bg-[var(--accent)] text-[var(--color-brand-strong)]"
            aria-hidden
          >
            <span className="material-icons text-3xl">event</span>
          </div>
        )}
        {type ? (
          <span className="absolute left-2.5 top-2.5 inline-flex max-w-[calc(100%-1.25rem)] min-h-8 items-center gap-1 rounded-full bg-[var(--color-brand)]/45 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
            {type.icon ? (
              <span className="material-icons shrink-0 text-sm" aria-hidden>
                {type.icon}
              </span>
            ) : null}
            <span className="truncate">{type.name}</span>
          </span>
        ) : null}
      </div>
    </Link>
  );
}