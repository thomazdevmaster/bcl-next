export const PRESENCE_TIME_ZONE = "America/Sao_Paulo";

const ONLINE_MS = 60_000;
const TODAY_MS = 24 * 60 * 60 * 1000;

export type PresenceTone = "online" | "today" | "away" | "unknown";

export type ResolvedPresence = {
  tone: PresenceTone;
  /** Rótulo de acesso: Online, Hoje, data/hora ou — */
  label: string;
  /** Para exportação e ordenação textual */
  exportLabel: string;
  showDot: boolean;
};

const datetimeFormatter = new Intl.DateTimeFormat("pt-BR", {
  timeZone: PRESENCE_TIME_ZONE,
  dateStyle: "short",
  timeStyle: "short",
});

function formatLastSeenDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return datetimeFormatter.format(date);
}

export function resolvePresence(
  lastSeenAt: string | null | undefined,
  now: Date = new Date(),
): ResolvedPresence {
  if (!lastSeenAt) {
    return {
      tone: "unknown",
      label: "—",
      exportLabel: "",
      showDot: false,
    };
  }
  const seen = new Date(lastSeenAt);
  if (Number.isNaN(seen.getTime())) {
    return {
      tone: "unknown",
      label: "—",
      exportLabel: "",
      showDot: false,
    };
  }
  const elapsed = now.getTime() - seen.getTime();
  if (elapsed < 0) {
    const formatted = formatLastSeenDateTime(lastSeenAt);
    return {
      tone: "away",
      label: formatted,
      exportLabel: formatted,
      showDot: false,
    };
  }
  if (elapsed < ONLINE_MS) {
    return {
      tone: "online",
      label: "Online",
      exportLabel: "Online",
      showDot: true,
    };
  }
  if (elapsed < TODAY_MS) {
    return {
      tone: "today",
      label: "Hoje",
      exportLabel: "Hoje",
      showDot: true,
    };
  }
  const formatted = formatLastSeenDateTime(lastSeenAt);
  return {
    tone: "away",
    label: formatted,
    exportLabel: formatted,
    showDot: false,
  };
}

export function formatPresenceAccessLabel(
  lastSeenAt: string | null | undefined,
  now?: Date,
): string {
  return resolvePresence(lastSeenAt, now).label;
}