import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PageThemeAudio } from "@/components/public/PageThemeAudio";
import { PresentationTypeBadge } from "@/components/public/PresentationTypeBadge";
import { fetchPublicPresentation } from "@/lib/publicApi";
import {
  formatPresentationWhen,
  presentationDateParts,
} from "@/lib/publicPortal";
import { buildShareMetadata } from "@/lib/shareMetadata";

interface AgendaEventPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: AgendaEventPageProps): Promise<Metadata> {
  const { id } = await params;
  const event = await fetchPublicPresentation(id);
  if (!event) {
    return buildShareMetadata({
      title: "Evento",
      path: `/agenda/${id}`,
    });
  }
  const when = formatPresentationWhen(event.startsAt);
  return buildShareMetadata({
    title: event.title,
    description: event.description?.trim() || `${when} · ${event.venue}`,
    imageUrl: event.coverUrl,
    path: `/agenda/${event.id}`,
  });
}

export default async function AgendaEventPage({ params }: AgendaEventPageProps) {
  const { id } = await params;
  const event = await fetchPublicPresentation(id);
  if (!event) notFound();

  const when = presentationDateParts(event.startsAt);

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 pb-28 sm:py-10">
      <PageThemeAudio src={event.themeAudioUrl} />
      <Link
        href="/agenda"
        className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-[var(--color-brand-strong)] no-underline hover:underline"
      >
        <span className="material-icons text-base" aria-hidden>
          arrow_back
        </span>
        Voltar à agenda
      </Link>

      <article className="mt-6 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-soft)]">
        {event.coverUrl ? (
          <div className="relative h-56 w-full sm:h-72">
            <Image
              src={event.coverUrl}
              alt=""
              fill
              className="object-cover"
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
          <div className="mt-3">
            <PresentationTypeBadge eventType={event.eventType} />
          </div>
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
