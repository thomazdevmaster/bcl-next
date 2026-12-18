"use client";

import { IconTooltip } from "@/components/shared/IconTooltip";
import {
  awarenessDeclineCount,
  documentAwarenessDeclineTooltip,
} from "@/domains/documents/documentAwarenessDeclineIndicator";
import type { DocumentRecord } from "@/domains/documents/types";

export function DocumentAwarenessDeclineBadge({
  record,
}: {
  record: Pick<DocumentRecord, "requiresAwareness" | "awarenessDeclinedCount">;
}) {
  const count = awarenessDeclineCount(record);
  if (count <= 0) {
    return null;
  }

  const tooltip = documentAwarenessDeclineTooltip(count);
  const ariaLabel =
    count === 1 ?
      "1 recusa de aceite obrigatório"
    : `${count} recusas de aceite obrigatório`;

  return (
    <IconTooltip label={tooltip}>
      <button
        type="button"
        className="inline-flex shrink-0 cursor-help rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
        aria-label={ariaLabel}
      >
        <span className="inline-flex min-h-6 min-w-6 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--warning)_45%,var(--border))] bg-[color-mix(in_srgb,var(--warning)_16%,var(--card))] px-1.5 text-[10px] font-bold leading-none text-[var(--warning)]">
          {count}
        </span>
      </button>
    </IconTooltip>
  );
}