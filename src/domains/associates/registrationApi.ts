import { apiFetch } from "@/lib/api";

import type { EnrollmentDraftPayload } from "@/domains/enrollments/types";
import type { EnrollmentPreviewResult } from "@/domains/enrollments/types";

export type AssociateRegistrationDraft = {
  id: number;
  status?: string;
  enrollmentNumber: string;
  currentStep: string;
  updatedAt?: string;
  payload: EnrollmentDraftPayload & {
    categoryId?: string;
    registeredAt?: string;
    deferEnrollment?: boolean;
  };
};

export type AssociateRegistrationSubmitResult = {
  personId: number;
  associateId: number;
  enrollmentNumber: string;
  enrollmentId?: number;
  temporaryPassword?: string;
};

export function listAssociateRegistrationDrafts(): Promise<
  AssociateRegistrationDraft[]
> {
  return apiFetch<AssociateRegistrationDraft[]>("/associate-registrations");
}

export function getAssociateRegistrationDraft(
  id: number,
): Promise<AssociateRegistrationDraft> {
  return apiFetch<AssociateRegistrationDraft>(`/associate-registrations/${id}`);
}

export function deleteAssociateRegistrationDraft(id: number): Promise<void> {
  return apiFetch<void>(`/associate-registrations/${id}`, {
    method: "DELETE",
  });
}

export function createAssociateRegistrationDraft(body: {
  currentStep?: string;
  payload: AssociateRegistrationDraft["payload"];
}): Promise<AssociateRegistrationDraft> {
  return apiFetch<AssociateRegistrationDraft>("/associate-registrations", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function updateAssociateRegistrationDraft(
  id: number,
  body: {
    currentStep?: string;
    payload: AssociateRegistrationDraft["payload"];
  },
): Promise<AssociateRegistrationDraft> {
  return apiFetch<AssociateRegistrationDraft>(`/associate-registrations/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

export function submitAssociateRegistration(
  id: number,
): Promise<AssociateRegistrationSubmitResult> {
  return apiFetch<AssociateRegistrationSubmitResult>(
    `/associate-registrations/${id}/submit`,
    { method: "POST" },
  );
}

export function commitAssociateRegistrationPersonal(
  id: number,
  payload: AssociateRegistrationDraft["payload"],
): Promise<AssociateRegistrationDraft> {
  return apiFetch<AssociateRegistrationDraft>(
    `/associate-registrations/${id}/commit-personal`,
    {
      method: "POST",
      body: JSON.stringify({ payload }),
    },
  );
}

export function commitAssociateRegistrationProfiles(
  id: number,
  payload: AssociateRegistrationDraft["payload"],
): Promise<AssociateRegistrationDraft & { temporaryPassword?: string }> {
  return apiFetch<AssociateRegistrationDraft & { temporaryPassword?: string }>(
    `/associate-registrations/${id}/commit-profiles`,
    {
      method: "POST",
      body: JSON.stringify({ payload }),
    },
  );
}

export function previewAssociateRegistrationDocument(
  draftId: number,
  body: { requiredDocumentId: number; bodyHtml?: string },
): Promise<EnrollmentPreviewResult> {
  return apiFetch<EnrollmentPreviewResult>(
    `/associate-registrations/${draftId}/preview-document`,
    {
      method: "POST",
      body: JSON.stringify(body),
    },
  );
}