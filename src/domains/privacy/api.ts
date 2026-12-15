import { apiFetch } from "@/lib/api";

import type {
  ConsentDefinition,
  ConsentRecord,
  DataSubjectRequest,
  LegalAcceptance,
  LegalAcceptancePolicyRecord,
  PublicLegalAcceptancePolicy,
} from "./types";

export function listConsentDefinitions(): Promise<ConsentDefinition[]> {
  return apiFetch<ConsentDefinition[]>("/consent-definitions");
}

export function listSubjectConsents(personId: number): Promise<ConsentRecord[]> {
  return apiFetch<ConsentRecord[]>(`/consents/subject/${personId}`);
}

export function upsertConsents(payload: {
  personId: number;
  items: { consentDefinitionId: number; granted: boolean }[];
}): Promise<{ saved: number }> {
  return apiFetch<{ saved: number }>("/consents", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export type LegalAcceptancePayload = {
  documentCode: string;
  versionCode: string;
  documentId?: number;
  documentVersionId?: number;
  guardianPersonId?: number;
  channel?: string;
};

export function recordLegalAcceptance(
  payload: LegalAcceptancePayload,
): Promise<LegalAcceptance> {
  return apiFetch<LegalAcceptance>("/legal-acceptances", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function listMyLegalAcceptances(): Promise<LegalAcceptance[]> {
  return apiFetch<LegalAcceptance[]>("/legal-acceptances/me");
}

export function createPublicPrivacyRequest(payload: {
  requesterName: string;
  requesterEmail: string;
  requesterPhone?: string;
  requestType: string;
  details?: string;
}): Promise<DataSubjectRequest> {
  return apiFetch<DataSubjectRequest>("/public/privacy/requests", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function listPrivacyRequests(): Promise<DataSubjectRequest[]> {
  return apiFetch<DataSubjectRequest[]>("/privacy/requests");
}

export function updatePrivacyRequest(
  id: number,
  payload: { status?: string; responseNotes?: string },
): Promise<DataSubjectRequest> {
  return apiFetch<DataSubjectRequest>(`/privacy/requests/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function listPublicSignupLegalPolicies(): Promise<
  PublicLegalAcceptancePolicy[]
> {
  return apiFetch<PublicLegalAcceptancePolicy[]>(
    "/public/legal-policies?context=signup",
    { skipAuth: true },
  );
}

export function listPendingLegalAcceptances(): Promise<
  PublicLegalAcceptancePolicy[]
> {
  return apiFetch<PublicLegalAcceptancePolicy[]>("/legal-acceptances/pending");
}

export function listLegalAcceptancePolicies(): Promise<
  LegalAcceptancePolicyRecord[]
> {
  return apiFetch<LegalAcceptancePolicyRecord[]>("/privacy/legal-policies");
}

export function createLegalAcceptancePolicy(
  payload: LegalAcceptancePolicyPayload,
): Promise<LegalAcceptancePolicyRecord> {
  return apiFetch<LegalAcceptancePolicyRecord>("/privacy/legal-policies", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateLegalAcceptancePolicy(
  id: number,
  payload: Partial<LegalAcceptancePolicyPayload>,
): Promise<LegalAcceptancePolicyRecord> {
  return apiFetch<LegalAcceptancePolicyRecord>(`/privacy/legal-policies/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteLegalAcceptancePolicy(id: number): Promise<void> {
  return apiFetch<void>(`/privacy/legal-policies/${id}`, { method: "DELETE" });
}

export type LegalAcceptancePolicyPayload = {
  code: string;
  title: string;
  portalPath?: string;
  documentId?: number | null;
  requiredOnSignup: boolean;
  active: boolean;
  sortOrder: number;
};
