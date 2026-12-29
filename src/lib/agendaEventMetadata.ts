import type { Metadata } from "next";

import type { Presentation } from "@/domains/presentations/types";
import { formatPresentationWhen } from "@/lib/publicPortal";
import { buildShareMetadataForPage } from "@/lib/shareMetadata.server";

/** Metadados de compartilhamento (WhatsApp, redes) para `/agenda/[id]`. */
export async function buildAgendaEventShareMetadata(
  id: string,
  event: Presentation | null,
): Promise<Metadata> {
  const path = `/agenda/${id}`;
  if (!event) {
    return buildShareMetadataForPage({
      title: "Evento na agenda",
      path,
    });
  }
  const when = formatPresentationWhen(event.startsAt);
  return buildShareMetadataForPage({
    title: event.title,
    description: event.description?.trim() || `${when} · ${event.venue}`,
    imageUrl: event.coverUrl,
    path: `/agenda/${event.id}`,
  });
}