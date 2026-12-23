import type { StatusBadgeTone } from "@/components/shared/statusBadgeTone";
import { statusBadgeClass } from "@/components/shared/statusBadgeTone";

import type { EnrollmentStatus } from "./types";

/** Situação exibida na lista de associados (inclui ausência de matrícula). */
export type EnrollmentSituation = EnrollmentStatus | "absent";

export const ENROLLMENT_SITUATION_LABEL: Record<EnrollmentSituation, string> = {
  absent: "Sem matrícula",
  draft: "Rascunho",
  awaiting_signature: "Aguardando assinatura",
  completed: "Ativa",
  expiring: "A vencer",
  expired: "Vencida",
  inactive: "Inativa",
  cancelled: "Cancelada",
};

const ENROLLMENT_SITUATION_TONE: Record<EnrollmentSituation, StatusBadgeTone> = {
  absent: "neutral",
  draft: "violet",
  awaiting_signature: "pink",
  completed: "emerald",
  expiring: "amber",
  expired: "orange",
  inactive: "red",
  cancelled: "neutral",
};

export function enrollmentSituationLabel(value: unknown): string {
  const key = String(value ?? "") as EnrollmentSituation;
  return ENROLLMENT_SITUATION_LABEL[key] ?? "—";
}

export function enrollmentSituationClass(value: unknown): string {
  const key = String(value ?? "") as EnrollmentSituation;
  const tone = ENROLLMENT_SITUATION_TONE[key];
  if (!tone) {
    return statusBadgeClass("muted");
  }
  return statusBadgeClass(tone);
}

export function parseEnrollmentSituation(value: unknown): EnrollmentSituation | "" {
  const key = String(value ?? "");
  if (key in ENROLLMENT_SITUATION_LABEL) {
    return key as EnrollmentSituation;
  }
  return "";
}