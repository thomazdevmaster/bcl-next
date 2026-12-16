"use client";

import { DomainGuard } from "@/components/domain/DomainGuard";
import { EnrollmentWizard } from "@/components/domain/enrollments/EnrollmentWizard";

export default function NovaMatriculaPage() {
  return (
    <DomainGuard resource="enrollments" action="create">
      <EnrollmentWizard />
    </DomainGuard>
  );
}
