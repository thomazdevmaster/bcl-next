import { presentationShowsCancelledOnAgenda } from "@/lib/publicPortal";
import type { Presentation } from "@/domains/presentations/types";

export function CancelledPresentationBadge({ event }: { event: Presentation }) {
  if (!presentationShowsCancelledOnAgenda(event)) {
    return null;
  }
  return (
    <span className="bcl-status-badge bcl-status-badge--tall bcl-status-badge--destructive uppercase tracking-wide">
      Cancelado
    </span>
  );
}