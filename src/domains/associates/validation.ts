import type { FormStageStatus } from "@/components/forms/FormStageProgress";
import type { EnrollmentRequiredDocument } from "@/domains/enrollments/types";
import {
  enrollmentDocumentsStepSchema,
  enrollmentGuardianStepSchema,
  enrollmentMusicianStepSchema,
  enrollmentPersonalStepSchema,
  enrollmentStudentStepSchema,
  enrollmentUserStepSchema,
  associateRegistrationPersonalStepSchema,
} from "@/domains/enrollments/schemas/enrollment.schema";
import type { EnrollmentStepIssue } from "@/domains/enrollments/validation";
import { associateRegistrationStepsFor, type AssociateRegistrationPayload } from "./steps";

function schemaForAssociateStep(
  stepId: string,
  payload: AssociateRegistrationPayload,
  documents: readonly EnrollmentRequiredDocument[],
  associateOnly: boolean,
) {
  switch (stepId) {
    case "personal":
      return associateOnly
        ? associateRegistrationPersonalStepSchema
        : enrollmentPersonalStepSchema;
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

export function issuesForAssociateRegistrationStep(
  stepId: string,
  payload: AssociateRegistrationPayload,
  documents: readonly EnrollmentRequiredDocument[],
  options?: { forceEnrollment?: boolean },
): EnrollmentStepIssue[] {
  const associateOnly = payload.deferEnrollment && !options?.forceEnrollment;
  const parsed = schemaForAssociateStep(
    stepId,
    payload,
    documents,
    associateOnly,
  ).safeParse(payload);
  if (parsed.success) return [];
  return parsed.error.issues.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message,
  }));
}

export function associateRegistrationStepStatuses(
  payload: AssociateRegistrationPayload,
  documents: readonly EnrollmentRequiredDocument[],
  options?: { forceEnrollment?: boolean },
): Record<string, FormStageStatus> {
  const statuses: Record<string, FormStageStatus> = {};
  for (const step of associateRegistrationStepsFor({
    birthDate: payload.birthDate,
    isMusician: payload.isMusician,
    isStudent: payload.isStudent,
    createUser: payload.createUser,
    deferEnrollment: options?.forceEnrollment ? false : payload.deferEnrollment,
  })) {
    const issues = issuesForAssociateRegistrationStep(
      step.id,
      payload,
      documents,
      options,
    );
    statuses[step.title] = issues.length === 0 ? "complete" : "error";
  }
  return statuses;
}