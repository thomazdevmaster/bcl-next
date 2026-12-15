"use client";

import { DomainGuard } from "@/components/domain/DomainGuard";
import { DocumentTemplateEditor } from "@/components/domain/documents/DocumentTemplateEditor";

export default function NovoTemplateDocumentoPage() {
  return (
    <DomainGuard resource="document_templates" action="create">
      <DocumentTemplateEditor />
    </DomainGuard>
  );
}
