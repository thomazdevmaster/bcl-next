"use client";

import { use } from "react";

import { DomainGuard } from "@/components/domain/DomainGuard";
import { AssociateRegistrationWizard } from "@/components/domain/associates/AssociateRegistrationWizard";

export default function AssociadoRascunhoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const draftId = Number.parseInt(id, 10);
  return (
    <DomainGuard resource="associate_registrations" action="update">
      <AssociateRegistrationWizard draftId={Number.isFinite(draftId) ? draftId : undefined} />
    </DomainGuard>
  );
}