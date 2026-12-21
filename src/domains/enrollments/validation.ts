import type { FormStageStatus } from "@/components/forms/FormStageProgress";
import { isPersonUnderage } from "@/domains/people/types";
import { z } from "zod";

import {
  enrollmentDocumentsStepSchema,
  enrollmentGuardianStepSchema,
  enrollmentMusicianStepSchema,
  enrollmentPersonalStepSchema,
  enrollmentStudentStepSchema,
  enrollmentUserStepSchema,
} from "./schemas/enrollment.schema";
import type { EnrollmentDraftPayload, EnrollmentRequiredDocument } from "./types";
import { enrollmentStepsFor } from "./steps";

export type EnrollmentStepIssue = {
  path: string;
  message: string;
};

function schemaForStep(
  stepId: string,
  payload: EnrollmentDraftPayload,
  documents: readonly EnrollmentRequiredDocument[],
) {
  switch (stepId) {
    case "associate":
      return z.object({
        associateId: z.string().min(1, "Selecione o associado."),
      });
    case "personal":
      return enrollmentPersonalStepSchema;
    case "guardian":
      return enrollmentGuardianStepSchema;
    case "musician":
      return enrollmentMusicianStepSchema;
    case "student":
      return enrollmentStudentStepSchema;
    case "user":
      return enrollmentUserStepSchema;
    default:
      return enrollmentDocumentsStepSchema(documents, payload.birthDate);
  }
}

export function issuesForEnrollmentStep(
  stepId: string,
  payload: EnrollmentDraftPayload,
  documents: readonly EnrollmentRequiredDocument[],
): EnrollmentStepIssue[] {
  const parsed = schemaForStep(stepId, payload, documents).safeParse(payload);
  if (parsed.success) return [];
  return parsed.error.issues.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message,
  }));
}

export function enrollmentStepStatuses(
  payload: EnrollmentDraftPayload,
  documents: readonly EnrollmentRequiredDocument[],
): Record<string, FormStageStatus> {
  const statuses: Record<string, FormStageStatus> = {};
  for (const step of enrollmentStepsFor(payload)) {
    const issues = issuesForEnrollmentStep(step.id, payload, documents);
    statuses[step.title] = issues.length === 0 ? "complete" : "error";
  }
  return statuses;
}

export function defaultSelectedDocumentIds(
  documents: readonly EnrollmentRequiredDocument[],
  birthDate: string,
): number[] {
  const minor = Boolean(birthDate && isPersonUnderage(birthDate));
  return documents
    .filter(
      (document) =>
        document.active && document.required && (!document.minorOnly || minor),
    )
    .map((document) => document.id);
}
