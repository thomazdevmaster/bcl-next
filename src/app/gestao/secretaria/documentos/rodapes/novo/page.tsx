"use client";

import { DomainGuard } from "@/components/domain/DomainGuard";
import { DocumentFooterEditor } from "@/components/domain/documents/DocumentFooterEditor";

export default function NovoRodapeDocumentoPage() {
  return (
    <DomainGuard resource="document_templates" action="create">
      <DocumentFooterEditor />
    </DomainGuard>
  );
}
