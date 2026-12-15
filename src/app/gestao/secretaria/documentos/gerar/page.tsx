"use client";

import { DomainGuard } from "@/components/domain/DomainGuard";
import { DocumentFromTemplateEditor } from "@/components/domain/documents/DocumentFromTemplateEditor";

export default function GerarDocumentoTemplatePage() {
  return (
    <DomainGuard resource="documents" action="create">
      <DocumentFromTemplateEditor />
    </DomainGuard>
  );
}
