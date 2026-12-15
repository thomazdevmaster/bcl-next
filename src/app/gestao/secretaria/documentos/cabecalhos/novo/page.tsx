"use client";

import { DomainGuard } from "@/components/domain/DomainGuard";
import { DocumentHeaderEditor } from "@/components/domain/documents/DocumentHeaderEditor";

export default function NovoCabecalhoDocumentoPage() {
  return (
    <DomainGuard resource="document_templates" action="create">
      <DocumentHeaderEditor />
    </DomainGuard>
  );
}
