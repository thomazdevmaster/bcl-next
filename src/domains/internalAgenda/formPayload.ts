import type { InternalAgendaItemFormValues } from "./schemas/item.schema";

const presentationDateTimeParts = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Sao_Paulo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

function zonedDateTimeParts(value: Date): Map<string, string> {
  return new Map(
    presentationDateTimeParts
      .formatToParts(value)
      .map(({ type, value: part }) => [type, part]),
  );
}

export function toBrasiliaLocalDateTime(value: unknown): string {
  if (!value) return "";
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) return "";
  const parts = zonedDateTimeParts(date);
  return `${parts.get("year")}-${parts.get("month")}-${parts.get("day")}T${parts.get("hour")}:${parts.get("minute")}`;
}

export function toBrasiliaIsoDateTime(value: unknown): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(
    String(value ?? ""),
  );
  if (!match) return "";
  const [, year, month, day, hour, minute] = match;
  const wallClockAsUtc = Date.UTC(
    Number(year),
    Number(month) - 1,
    Number(day),
    Number(hour),
    Number(minute),
  );
  const zoneParts = zonedDateTimeParts(new Date(wallClockAsUtc));
  const zonedClockAsUtc = Date.UTC(
    Number(zoneParts.get("year")),
    Number(zoneParts.get("month")) - 1,
    Number(zoneParts.get("day")),
    Number(zoneParts.get("hour")),
    Number(zoneParts.get("minute")),
    Number(zoneParts.get("second") ?? 0),
  );
  const offset = zonedClockAsUtc - wallClockAsUtc;
  const instant = new Date(wallClockAsUtc - offset);
  return Number.isNaN(instant.getTime()) ? "" : instant.toISOString();
}

export function itemFormToApiPayload(values: InternalAgendaItemFormValues) {
  return {
    categoryId: values.categoryId ? Number(values.categoryId) : null,
    title: values.title.trim(),
    description: values.description.trim() || undefined,
    startsAt: toBrasiliaIsoDateTime(values.startsAt),
    endsAt: values.endsAt.trim()
      ? toBrasiliaIsoDateTime(values.endsAt)
      : undefined,
    venue: values.venue.trim(),
    videoUrl: values.videoUrl.trim() || undefined,
    coverUrl: values.coverUrl.trim() || undefined,
    visibility: values.visibility,
    presenceRequired: values.presenceRequired,
  };
}

export function itemToFormValues(
  item: {
    categoryId?: number | null;
    title: string;
    description?: string | null;
    startsAt?: string | null;
    endsAt?: string | null;
    venue?: string;
    videoUrl?: string | null;
    coverUrl?: string | null;
    visibility: "public" | "internal";
    presenceRequired?: boolean;
  },
): InternalAgendaItemFormValues {
  return {
    categoryId: item.categoryId != null ? String(item.categoryId) : "",
    title: item.title ?? "",
    description: item.description ?? "",
    startsAt: item.startsAt ? toBrasiliaLocalDateTime(item.startsAt) : "",
    endsAt: item.endsAt ? toBrasiliaLocalDateTime(item.endsAt) : "",
    venue: item.venue ?? "",
    videoUrl: item.videoUrl ?? "",
    coverUrl: item.coverUrl ?? "",
    visibility: item.visibility,
    presenceRequired: item.presenceRequired ?? false,
  };
}