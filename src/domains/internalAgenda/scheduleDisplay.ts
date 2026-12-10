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
  past: "rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-0.5 text-[var(--muted)] line-through decoration-[var(--muted)]",
  currentMonthDraft:
    "rounded-lg border border-amber-500/50 bg-amber-500/10 px-2 py-0.5 font-medium text-amber-900 dark:text-amber-100",
  currentMonthPublished:
    "rounded-lg border border-[var(--primary)]/40 bg-[var(--primary)]/10 px-2 py-0.5 font-semibold text-[var(--primary)]",
  futureDraft:
    "rounded-lg border border-dashed border-amber-600/40 bg-amber-500/5 px-2 py-0.5 text-amber-950 dark:text-amber-50",
  futurePublished:
    "rounded-lg border border-emerald-600/30 bg-emerald-500/10 px-2 py-0.5 text-emerald-900 dark:text-emerald-100",
};