/** Pílulas de status — ver `src/core/theme/status-badges.css`. */

export const STATUS_BADGE_PILL = "bcl-status-badge";

export const STATUS_BADGE_PILL_TALL = "bcl-status-badge bcl-status-badge--tall";

export const statusBadgeTone = {
  neutral: "bcl-status-badge--neutral",
  muted: "bcl-status-badge--muted",
  emerald: "bcl-status-badge--emerald",
  violet: "bcl-status-badge--violet",
  sky: "bcl-status-badge--sky",
  fuchsia: "bcl-status-badge--fuchsia",
  rose: "bcl-status-badge--rose",
  amber: "bcl-status-badge--amber",
  orange: "bcl-status-badge--orange",
  red: "bcl-status-badge--red",
  pink: "bcl-status-badge--pink",
  blue: "bcl-status-badge--blue",
  teal: "bcl-status-badge--teal",
  indigo: "bcl-status-badge--indigo",
  cyan: "bcl-status-badge--cyan",
  lime: "bcl-status-badge--lime",
  destructive: "bcl-status-badge--destructive",
  brand: "bcl-status-badge--brand",
} as const;

export type StatusBadgeTone = keyof typeof statusBadgeTone;

export function statusBadgeClass(
  tone: StatusBadgeTone,
  shell: string = STATUS_BADGE_PILL,
): string {
  return `${shell} ${statusBadgeTone[tone]}`.trim();
}

/** Valores wire comuns em colunas `format: status` do CRUD. */
const STATUS_FORMAT_TONE: Record<string, StatusBadgeTone> = {
  active: "emerald",
  inactive: "neutral",
  available: "emerald",
  in_use: "sky",
  maintenance: "amber",
  retired: "neutral",
  draft: "violet",
  scheduled: "sky",
  done: "emerald",
  cancelled: "neutral",
  published: "emerald",
  public: "sky",
  private: "muted",
  processing: "amber",
  ready: "emerald",
  failed: "red",
  skipped: "muted",
};

export function statusFormatTone(value: unknown): StatusBadgeTone | null {
  const key = String(value ?? "").trim();
  if (!key || key === "—") return null;
  return STATUS_FORMAT_TONE[key] ?? null;
}