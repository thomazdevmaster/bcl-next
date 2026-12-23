import {
  STATUS_BADGE_PILL,
  statusBadgeClass,
  statusFormatTone,
} from "@/components/shared/statusBadgeTone";

export function StatusFormatBadge({
  value,
  label,
}: {
  value: unknown;
  label: string;
}) {
  const tone = statusFormatTone(value);
  if (!tone || !label || label === "—") {
    return <span className="text-[var(--muted)]">{label || "—"}</span>;
  }
  return <span className={statusBadgeClass(tone, STATUS_BADGE_PILL)}>{label}</span>;
}