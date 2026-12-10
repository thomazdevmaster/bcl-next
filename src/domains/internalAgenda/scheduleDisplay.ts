import type { InternalAgendaItemStatus } from "./types";

export type InternalAgendaWhenTone =
  | "noDate"
  | "past"
  | "currentMonthDraft"
  | "currentMonthPublished"
  | "futureDraft"
  | "futurePublished";

export type InternalAgendaWhenDisplay = {
  label: string;
  tone: InternalAgendaWhenTone;
  title: string;
};

const SAO_PAULO = "America/Sao_Paulo";

export function formatInternalAgendaWhen(
  startsAt?: string | null,
): string {
  if (!startsAt) return "—";
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      dateStyle: "short",
      timeStyle: "short",
      timeZone: SAO_PAULO,
    }).format(new Date(startsAt));
  } catch {
    return startsAt;
  }
}

function sameCalendarMonthInTimeZone(
  a: Date,
  b: Date,
  timeZone: string,
): boolean {
  const parts = (date: Date) => {
    const formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
    });
    const [year, month] = formatter.format(date).split("-");
    return { year: Number(year), month: Number(month) };
  };
  const left = parts(a);
  const right = parts(b);
  return left.year === right.year && left.month === right.month;
}

export function internalAgendaWhenDisplay(
  input: {
    startsAt?: string | null;
    status: InternalAgendaItemStatus | "cancelled";
  },
  now: Date = new Date(),
): InternalAgendaWhenDisplay {
  const label = formatInternalAgendaWhen(input.startsAt);
  if (!input.startsAt) {
    return {
      label,
      tone: "noDate",
      title: "Sem data de início",
    };
  }
  const start = new Date(input.startsAt);
  if (Number.isNaN(start.getTime())) {
    return { label, tone: "noDate", title: "Data inválida" };
  }

  const isPast = start.getTime() < now.getTime();
  const inCurrentMonth = sameCalendarMonthInTimeZone(start, now, SAO_PAULO);
  const published =
    input.status === "published" || input.status === "cancelled";
  const draft = !published;

  if (isPast) {
    return {
      label,
      tone: "past",
      title: published
        ? "Evento publicado que já ocorreu"
        : "Rascunho com data passada",
    };
  }
  if (inCurrentMonth && draft) {
    return {
      label,
      tone: "currentMonthDraft",
      title: "Rascunho agendado para este mês",
    };
  }
  if (inCurrentMonth && published) {
    return {
      label,
      tone: "currentMonthPublished",
      title: "Evento publicado neste mês",
    };
  }
  if (draft) {
    return {
      label,
      tone: "futureDraft",
      title: "Rascunho agendado",
    };
  }
  return {
    label,
    tone: "futurePublished",
    title: "Evento publicado",
  };
}

export const internalAgendaWhenToneClass: Record<
  InternalAgendaWhenTone,
  string
> = {
  noDate: "text-[var(--muted)]",
  past: "rounded-lg border border-[var(--border)] bg-[var(--card-secondary)] px-2 py-0.5 text-[var(--muted)] line-through decoration-[var(--muted)]",
  currentMonthDraft:
    "rounded-lg border px-2 py-0.5 font-medium border-[var(--agenda-when-draft-strong-border)] bg-[var(--agenda-when-draft-strong-bg)] text-[var(--agenda-when-draft-strong-fg)]",
  currentMonthPublished:
    "rounded-lg border px-2 py-0.5 font-semibold border-[var(--agenda-when-published-strong-border)] bg-[var(--agenda-when-published-strong-bg)] text-[var(--agenda-when-published-strong-fg)]",
  futureDraft:
    "rounded-lg border border-dashed px-2 py-0.5 border-[var(--agenda-when-draft-border)] bg-[var(--agenda-when-draft-bg)] text-[var(--agenda-when-draft-fg)]",
  futurePublished:
    "rounded-lg border px-2 py-0.5 border-[var(--agenda-when-published-border)] bg-[var(--agenda-when-published-bg)] text-[var(--agenda-when-published-fg)]",
};