import { apiFetch } from "@/lib/api";

import type { PortalAgendaEvent } from "./portalEvent";

export function listPortalAgendaEvents(): Promise<PortalAgendaEvent[]> {
  return apiFetch<PortalAgendaEvent[]>("/internal-agenda/portal");
}

export async function fetchPortalAgendaEventAuthenticated(
  routeId: string,
): Promise<PortalAgendaEvent | null> {
  if (!/^\d+$/.test(routeId)) return null;
  try {
    return await apiFetch<PortalAgendaEvent>(`/internal-agenda/portal/${routeId}`);
  } catch {
    try {
      return await apiFetch<PortalAgendaEvent>(
        `/internal-agenda/portal/by-presentation/${routeId}`,
      );
    } catch {
      return null;
    }
  }
}

/** ID canônico do item quando a URL ainda usa `presentationId`. */
export function canonicalPortalItemId(
  routeId: string,
  event: PortalAgendaEvent,
): string | null {
  if (String(event.id) === routeId) return null;
  if (event.presentationId != null && String(event.presentationId) === routeId) {
    return String(event.id);
  }
  return null;
}