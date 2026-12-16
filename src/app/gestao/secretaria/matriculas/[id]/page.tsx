"use client";

import { useParams } from "next/navigation";

import { DomainGuard } from "@/components/domain/DomainGuard";
import { EnrollmentWizard } from "@/components/domain/enrollments/EnrollmentWizard";

export default function MatriculaDetalhePage() {
  const params = useParams<{ id: string }>();
  const enrollmentId = Number(params?.id);
  return (
    <DomainGuard resource="enrollments" action="read">
      <EnrollmentWizard
        enrollmentId={Number.isFinite(enrollmentId) ? enrollmentId : undefined}
      />
    </DomainGuard>
  );
}
