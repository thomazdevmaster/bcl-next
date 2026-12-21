"use client";

import { DomainGuard } from "@/components/domain/DomainGuard";
import { AssociateRegistrationWizard } from "@/components/domain/associates/AssociateRegistrationWizard";

export default function NovoAssociadoPage() {
  return (
    <DomainGuard resource="associate_registrations" action="create">
      <AssociateRegistrationWizard />
    </DomainGuard>
  );
}