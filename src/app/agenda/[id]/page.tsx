import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AgendaEventAuthenticatedLoader } from "@/components/public/AgendaEventAuthenticatedLoader";
import { AgendaEventView } from "@/components/public/AgendaEventView";
import { fetchPublicPresentation } from "@/lib/publicApi";
import {
  formatPresentationWhen,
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
  if (!/^\d+$/.test(id)) notFound();

  const event = await fetchPublicPresentation(id);
  if (event) {
    return <AgendaEventView event={event} />;
  }

  return <AgendaEventAuthenticatedLoader id={id} />;
}