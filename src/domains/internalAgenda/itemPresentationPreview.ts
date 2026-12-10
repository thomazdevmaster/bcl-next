import type { Presentation } from "@/domains/presentations/types";

import type { InternalAgendaItemDetail } from "./types";

export function itemToPresentationPreview(
  item: InternalAgendaItemDetail,
  options?: {
    presentationId?: number | null;
    eventType?: Presentation["eventType"];
    isPublic?: boolean;
  },
): Presentation {
  const startsAt = item.startsAt?.trim() || new Date().toISOString();
  return {
    id: options?.presentationId ?? item.presentationId ?? 0,
    title: item.title.trim() || "Evento sem título",
    venue: item.venue?.trim() || "A definir",
    startsAt,
    endsAt: item.endsAt ?? undefined,
    description: item.description ?? undefined,
    repertoireIds: [],
    coverUrl: item.coverUrl ?? undefined,
    isPublic: options?.isPublic ?? item.visibility === "public",
    status:
      item.status === "cancelled"
        ? "cancelled"
        : item.status === "published"
          ? "scheduled"
          : "draft",
    cancellationReason: item.cancellationReason ?? undefined,
    cancelledAt: item.cancelledAt ?? undefined,
    eventType: options?.eventType ?? null,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}