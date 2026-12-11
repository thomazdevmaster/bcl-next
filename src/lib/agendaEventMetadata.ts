import type { Metadata } from "next";

import type { Presentation } from "@/domains/presentations/types";
import { formatPresentationWhen } from "@/lib/publicPortal";
import { buildShareMetadata } from "@/lib/shareMetadata";

/** Metadados de compartilhamento (WhatsApp, redes) para `/agenda/[id]`. */
export function buildAgendaEventShareMetadata(
  id: string,
  event: Presentation | null,
): Metadata {
  const path = `/agenda/${id}`;
  if (!event) {
    return buildShareMetadata({
      title: "Evento na agenda",
      path,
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