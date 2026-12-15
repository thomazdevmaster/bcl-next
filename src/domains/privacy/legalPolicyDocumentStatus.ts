import type { LegalAcceptancePolicyRecord } from "./types";

export const LEGAL_POLICY_PORTAL_CHECKBOX_VERSION = "portal-checkbox";

export function isLegalPolicyDocumentPublished(
  row: Pick<LegalAcceptancePolicyRecord, "documentId" | "publishedVersionCode">,
): boolean {
  if (row.documentId == null) return false;
  const version = row.publishedVersionCode?.trim();
  if (!version) return false;
  return version.toLowerCase() !== LEGAL_POLICY_PORTAL_CHECKBOX_VERSION;
}