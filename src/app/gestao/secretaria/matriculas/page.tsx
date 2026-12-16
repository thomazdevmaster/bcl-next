"use client";

import { DomainGuard } from "@/components/domain/DomainGuard";
import { EnrollmentWorkspace } from "@/components/domain/enrollments/EnrollmentWorkspace";

export default function MatriculasPage() {
  return (
    <DomainGuard resource="enrollments" action="read">
      <EnrollmentWorkspace />
    </DomainGuard>
  );
}
