import { enrollmentStepsFor, type EnrollmentStep } from "@/domains/enrollments/steps";
import type { EnrollmentDraftPayload } from "@/domains/enrollments/types";

export type AssociateRegistrationPayload = EnrollmentDraftPayload & {
  categoryId: string;
  registeredAt: string;
  deferEnrollment: boolean;
};

export function associateRegistrationStepsFor(
  payload: Pick<
    AssociateRegistrationPayload,
    "birthDate" | "isMusician" | "isStudent" | "createUser" | "deferEnrollment"
  >,
): EnrollmentStep[] {
  const steps = enrollmentStepsFor(payload);
  if (payload.deferEnrollment) {
    return steps.filter((step) => step.id !== "documents");
  }
  return steps;
}