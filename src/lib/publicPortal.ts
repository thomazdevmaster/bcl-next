import type { MediaKind, MediaPost } from "@/domains/media/types";
import type { Presentation } from "@/domains/presentations/types";

export type FeedLoadStatus = "loading" | "success" | "failed";

const KIND_LABELS: Record<MediaKind, string> = {
  article: "Matéria",
  photo: "Galeria",
  video: "Vídeo",
};

const KIND_ICONS: Record<MediaKind, string> = {
  article: "article",
  photo: "photo_library",
  video: "smart_display",
};

export function mediaKindLabel(kind: MediaKind): string {
  return KIND_LABELS[kind];
}

export function mediaKindIcon(kind: MediaKind): string {
  return KIND_ICONS[kind];
}

export function formatPresentationWhen(iso: string): string {
  return new Date(iso).toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const AGENDA_TIME_ZONE = "America/Sao_Paulo";

export function formatAgendaMonthGroupLabel(iso: string): string {
  const formatted = new Intl.DateTimeFormat("pt-BR", {
    timeZone: AGENDA_TIME_ZONE,
    month: "long",
    year: "numeric",
  }).format(new Date(iso));
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function formatAgendaTimelineWhen(iso: string): string {
  const parts = presentationDateParts(iso);
  return `${parts.day} ${parts.month} · ${parts.time}`;
}

export function groupPresentationsByMonth(
  events: Presentation[],
): { monthLabel: string; events: Presentation[] }[] {
  const groups: { monthLabel: string; events: Presentation[] }[] = [];
  const labelToIndex = new Map<string, number>();
  for (const event of events) {
    const monthLabel = formatAgendaMonthGroupLabel(event.startsAt);
    const idx = labelToIndex.get(monthLabel);
    if (idx === undefined) {
      labelToIndex.set(monthLabel, groups.length);
      groups.push({ monthLabel, events: [event] });
    } else {
      groups[idx].events.push(event);
    }
  }
  return groups;
}

export function presentationDateParts(iso: string): {
  day: string;
  month: string;
  time: string;
} {
  const date = new Date(iso);
  const month = new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    month: "short",
  })
    .format(date)
    .replace(".", "");
  return {
    day: new Intl.DateTimeFormat("pt-BR", {
      timeZone: "America/Sao_Paulo",
      day: "2-digit",
    }).format(date),
    month,
    time: new Intl.DateTimeFormat("pt-BR", {
      timeZone: "America/Sao_Paulo",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date),
  };
}

export function formatPublishedDate(iso?: string): string | null {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function saoPauloDateParts(iso: string): { year: number; month: number; day: number } {
  const formatted = new Intl.DateTimeFormat("en-CA", {
    timeZone: AGENDA_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));
  const [year, month, day] = formatted.split("-").map(Number);
  return { year, month, day };
}

/** Fim do dia civil (em SP) seguinte ao dia do evento — cancelado some da agenda depois disso. */
export function cancellationAgendaVisibleUntilMs(startsAtIso: string): number {
  const { year, month, day } = saoPauloDateParts(startsAtIso);
  const startOfDayAfterGrace = Date.UTC(year, month - 1, day + 2, 3, 0, 0, 0);
  return startOfDayAfterGrace - 1;
}

export function presentationShowsCancelledOnAgenda(
  item: Presentation,
  now = Date.now(),
): boolean {
  if (item.status !== "cancelled") return false;
  return now <= cancellationAgendaVisibleUntilMs(item.startsAt);
}

export function isUpcomingPublicPresentation(
  item: Presentation,
  now = Date.now(),
): boolean {
  if (!item.isPublic || item.status === "done") return false;
  if (item.status === "cancelled") {
    return presentationShowsCancelledOnAgenda(item, now);
  }
  return new Date(item.startsAt).getTime() >= now;
}

/** Próximos eventos visíveis na agenda do portal (públicos ou internos para participantes). */
export function isUpcomingPortalPresentation(
  item: Presentation,
  now = Date.now(),
): boolean {
  if (item.status === "done") return false;
  if (item.status === "cancelled") {
    return presentationShowsCancelledOnAgenda(item, now);
  }
  return new Date(item.startsAt).getTime() >= now;
}

export function presentationIsParticipantOnly(item: Presentation): boolean {
  return !item.isPublic;
}

export function sortPresentationsByDate(items: Presentation[]): Presentation[] {
  return [...items].sort(
    (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime(),
  );
}

export function upcomingPublicPresentations(
  items: Presentation[],
  limit?: number,
): Presentation[] {
  const sorted = sortPresentationsByDate(
    items.filter((item) => isUpcomingPublicPresentation(item)),
  );
  return limit ? sorted.slice(0, limit) : sorted;
}

export function upcomingPortalPresentations(
  items: Presentation[],
  limit?: number,
): Presentation[] {
  const sorted = sortPresentationsByDate(
    items.filter((item) => isUpcomingPortalPresentation(item)),
  );
  return limit ? sorted.slice(0, limit) : sorted;
}

export function pastPublicPresentations(
  items: Presentation[],
  now = Date.now(),
): Presentation[] {
  return pastPortalPresentations(items, now);
}

export function pastPortalPresentations(
  items: Presentation[],
  now = Date.now(),
): Presentation[] {
  return sortPresentationsByDate(
    items.filter((item) => {
      if (presentationShowsCancelledOnAgenda(item, now)) {
        return false;
      }
      return new Date(item.startsAt).getTime() < now;
    }),
  ).reverse();
}

export function orderMediaPosts(
  items: MediaPost[],
  orderIds: string[] = [],
): MediaPost[] {
  const rank = new Map(orderIds.map((id, index) => [id, index]));
  return [...items].sort((a, b) => {
    const left = rank.get(String(a.id));
    const right = rank.get(String(b.id));
    if (left !== undefined || right !== undefined) {
      if (left === undefined) return 1;
      if (right === undefined) return -1;
      if (left !== right) return left - right;
    }
    return (
      new Date(b.publishedAt ?? b.createdAt).getTime() -
      new Date(a.publishedAt ?? a.createdAt).getTime()
    );
  });
}

export function publishedMediaPosts(
  items: MediaPost[],
  orderIds: string[] = [],
): MediaPost[] {
  return orderMediaPosts(
    items.filter((item) => item.status === "published"),
    orderIds,
  );
}

export function latestPublishedMediaPosts(items: MediaPost[]): MediaPost[] {
  return items
    .filter((item) => item.status === "published")
    .sort(
      (a, b) =>
        new Date(b.publishedAt ?? b.createdAt).getTime() -
        new Date(a.publishedAt ?? a.createdAt).getTime(),
    );
}
