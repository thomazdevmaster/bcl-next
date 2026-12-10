import { presentationShowsCancelledOnAgenda } from "@/lib/publicPortal";
import type { Presentation } from "@/domains/presentations/types";

export function CancelledPresentationBadge({ event }: { event: Presentation }) {
  if (!presentationShowsCancelledOnAgenda(event)) {
    return null;
  }
  return (
    <span className="inline-flex min-h-8 items-center rounded-full border border-[var(--destructive)]/35 bg-[var(--destructive)]/10 px-3 text-xs font-semibold uppercase tracking-wide text-[var(--destructive)]">
      Cancelado
    </span>
  );
}