import { statusBadgeClass, STATUS_BADGE_PILL_TALL } from "@/components/shared/statusBadgeTone";

import type { AdministrativeCompletionStatus } from "./administrativeCompletion";

export const ADMINISTRATIVE_COMPLETION_BADGE: Record<
  AdministrativeCompletionStatus,
  { label: string; className: string }
> = {
  incomplete: {
    label: "Cadastro incompleto",
    className: statusBadgeClass("amber", STATUS_BADGE_PILL_TALL),
  },
  complete: {
    label: "Completo",
    className: statusBadgeClass("emerald", STATUS_BADGE_PILL_TALL),
  },
  unverified: {
    label: "Não foi possível verificar",
    className: statusBadgeClass("muted", STATUS_BADGE_PILL_TALL),
  },
};