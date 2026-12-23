"use client";

import { resolvePresence, type PresenceTone } from "@/domains/users/presence";

const DOT_CLASS: Record<Exclude<PresenceTone, "away" | "unknown">, string> = {
  online: "bg-emerald-500",
  today: "bg-amber-400",
};

type PersonPresenceLabelProps = {
  displayName: string;
  userId?: string | number | null;
  lastSeenAt?: string | null;
  /** Só o rótulo de acesso (coluna Último acesso). */
  mode?: "person" | "access";
  className?: string;
};

function PresenceDot({
  tone,
  label,
}: {
  tone: PresenceTone;
  label: string;
}) {
  if (tone !== "online" && tone !== "today") return null;
  return (
    <span
      className={`inline-block size-2.5 shrink-0 rounded-full ${DOT_CLASS[tone]}`}
      aria-hidden
      title={label}
    />
  );
}

export function PersonPresenceLabel({
  displayName,
  userId: _userId,
  lastSeenAt,
  mode = "person",
  className = "",
}: PersonPresenceLabelProps) {
  const presence = resolvePresence(lastSeenAt);

  if (mode === "access") {
    return (
      <span
        className={`inline-flex items-center gap-1.5 text-sm ${className}`.trim()}
      >
        {presence.showDot ? (
          <PresenceDot tone={presence.tone} label={presence.label} />
        ) : null}
        <span>{presence.label}</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex min-w-0 items-center gap-1.5 ${className}`.trim()}
    >
      {presence.showDot ? (
        <PresenceDot tone={presence.tone} label={presence.label} />
      ) : null}
      <span className="truncate">{displayName}</span>
    </span>
  );
}