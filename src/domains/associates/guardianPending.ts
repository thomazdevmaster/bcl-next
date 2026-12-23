import { formatPhoneNumber } from "@/domains/people/formatting";
import {
  GUARDIAN_RELATIONSHIP_LABEL,
  isPersonUnderage,
  type GuardianRelationship,
} from "@/domains/people/types";

export const GUARDIAN_PENDING_CHANGED_EVENT = "bcl:guardian-pending-changed";

export function notifyGuardianPendingChanged(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(GUARDIAN_PENDING_CHANGED_EVENT));
}

export function associateHasLinkedGuardian(row: Record<string, unknown>): boolean {
  const guardianId = row.guardianId;
  return guardianId != null && String(guardianId).trim() !== "";
}

export function associateIsMinorWithoutGuardian(
  row: Record<string, unknown>,
): boolean {
  const birthDate = String(row.birthDate ?? "").trim();
  if (!birthDate || !isPersonUnderage(birthDate)) return false;
  return !associateHasLinkedGuardian(row);
}

export function associateMinorGuardianHoverTitle(
  row: Record<string, unknown>,
): string | undefined {
  const birthDate = String(row.birthDate ?? "").trim();
  if (!birthDate || !isPersonUnderage(birthDate)) return undefined;
  if (!associateHasLinkedGuardian(row)) {
    return "Menor sem responsável vinculado. Vincule em Vínculo menor/responsável.";
  }
  const name = String(row.guardianName ?? "").trim() || "Responsável";
  const relationship = row.guardianRelationship as
    | GuardianRelationship
    | undefined;
  const relLabel =
    relationship && relationship in GUARDIAN_RELATIONSHIP_LABEL
      ? GUARDIAN_RELATIONSHIP_LABEL[relationship]
      : "";
  const phoneRaw = String(row.guardianPhone ?? "").trim();
  const phone = phoneRaw ? formatPhoneNumber(phoneRaw) : "";
  const parts = [`Responsável: ${name}`];
  if (relLabel) parts.push(relLabel);
  if (phone) parts.push(`Tel. ${phone}`);
  return parts.join(" · ");
}

/** Destaque só no texto; linha da tabela permanece igual às demais. */
export const ASSOCIATE_MINOR_WITHOUT_GUARDIAN_TEXT_CLASS =
  "font-semibold text-[var(--destructive)]";