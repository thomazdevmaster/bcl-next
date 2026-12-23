import type { FormStageStatus } from "@/components/forms/FormStageProgress";
import {
  associateRegistrationPersonalStepSchema,
  enrollmentGuardianStepSchema,
  enrollmentMusicianStepSchema,
  enrollmentStudentStepSchema,
} from "@/domains/enrollments/schemas/enrollment.schema";
import { associateRegistrationUserStepSchema } from "@/domains/associates/schemas/registration-user.schema";
import type { EnrollmentStepIssue } from "@/domains/enrollments/validation";
import { z } from "zod";

import {
  associateSecretaryStepsFor,
  type AssociateRegistrationPayload,
  type AssociateSecretaryStepId,
} from "./steps";

/** Responsável pode ser preenchido depois na aba Vínculo menor/responsável. */
export function isGuardianStepDeferred(
  payload: Pick<
    AssociateRegistrationPayload,
    "guardianId" | "guardianRelationship" | "guardian"
  >,
): boolean {
  const guardianId = String(payload.guardianId ?? "").trim();
  const relationship = String(payload.guardianRelationship ?? "").trim();
  const fullName = String(payload.guardian?.fullName ?? "").trim();
  return !guardianId && !relationship && !fullName;
}

const profilesFlagsSchema = z.object({
  isMusician: z.boolean(),
  isStudent: z.boolean(),
  createUser: z.boolean(),
});

export function issuesForAssociateSecretaryStep(
  stepId: AssociateSecretaryStepId,
  payload: AssociateRegistrationPayload,
): EnrollmentStepIssue[] {
  switch (stepId) {
    case "personal": {
      const parsed = associateRegistrationPersonalStepSchema.safeParse(payload);
      if (parsed.success) return [];
      return parsed.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      }));
    }
    case "guardian": {
      if (isGuardianStepDeferred(payload)) return [];
      const parsed = enrollmentGuardianStepSchema.safeParse(payload);
      if (parsed.success) return [];
      return parsed.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      }));
    }
    case "profiles": {
      const flags = profilesFlagsSchema.safeParse(payload);
      const issues: EnrollmentStepIssue[] = [];
      if (!flags.success) {
        flags.error.issues.forEach((issue) =>
          issues.push({
            path: issue.path.join("."),
            message: issue.message,
          }),
        );
        return issues;
      }
      if (payload.isMusician) {
        const musician = enrollmentMusicianStepSchema.safeParse(payload);
        if (!musician.success) {
          musician.error.issues.forEach((issue) =>
            issues.push({
              path: issue.path.join("."),
              message: issue.message,
            }),
          );
        }
      }
      if (payload.isStudent) {
        const student = enrollmentStudentStepSchema.safeParse(payload);
        if (!student.success) {
          student.error.issues.forEach((issue) =>
            issues.push({
              path: issue.path.join("."),
              message: issue.message,
            }),
          );
        }
      }
      if (payload.createUser) {
        const user = associateRegistrationUserStepSchema.safeParse(payload);
        if (!user.success) {
          user.error.issues.forEach((issue) =>
            issues.push({
              path: issue.path.join("."),
              message: issue.message,
            }),
          );
        }
      }
      return issues;
    }
  }
  return [];
}

export function associateSecretaryStepStatuses(
  payload: AssociateRegistrationPayload,
): Record<string, FormStageStatus> {
  const statuses: Record<string, FormStageStatus> = {};
  for (const step of associateSecretaryStepsFor(payload)) {
    const issues = issuesForAssociateSecretaryStep(step.id, payload);
    statuses[step.title] = issues.length === 0 ? "complete" : "error";
  }
  return statuses;
}