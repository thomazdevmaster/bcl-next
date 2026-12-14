import type { EntityId } from "@/domains/shared";
import type { Presentation, PresentationStatus } from "@/domains/presentations/types";

export type PortalAgendaVisibility = "public" | "internal";

/** Evento exposto no portal — fonte: `GET /internal-agenda/portal*`. */
export type PortalAgendaEvent = {
  id: number;
  itemId: number;
  presentationId?: number | null;
  title: string;
  venue: string;
  startsAt: string;
  endsAt?: string;
  description?: string;
  repertoireIds: EntityId[];
  coverUrl?: string;
  themeAudioUrl?: string;
  isPublic: boolean;
  visibility: PortalAgendaVisibility;
  status: PresentationStatus;
  cancelledAt?: string | null;
  cancellationReason?: string | null;
  eventType?: Presentation["eventType"];
  createdAt: string;
  updatedAt: string;
};

export function portalAgendaEventToPresentation(
  event: PortalAgendaEvent,
): Presentation {
  return {
    id: event.id,
    title: event.title,
    venue: event.venue,
    startsAt: event.startsAt,
    endsAt: event.endsAt,
    description: event.description,
    repertoireIds: event.repertoireIds ?? [],
    coverUrl: event.coverUrl,
    themeAudioUrl: event.themeAudioUrl,
    isPublic: event.isPublic,
    status: event.status,
    cancelledAt: event.cancelledAt,
    cancellationReason: event.cancellationReason,
    internalAgendaItemId: event.itemId,
    eventType: event.eventType ?? null,
    createdAt: event.createdAt,
    updatedAt: event.updatedAt,
  };
}