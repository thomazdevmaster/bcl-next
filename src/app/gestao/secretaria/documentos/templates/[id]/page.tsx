"use client";

import { useParams } from "next/navigation";

import { DomainGuard } from "@/components/domain/DomainGuard";
import { DocumentTemplateEditor } from "@/components/domain/documents/DocumentTemplateEditor";

export default function EditarTemplateDocumentoPage() {
  const params = useParams<{ id: string }>();
  const templateId = Number(params?.id);
  return (
    <DomainGuard resource="document_templates" action="update">
      <DocumentTemplateEditor
        templateId={Number.isFinite(templateId) ? templateId : undefined}
      />
    </DomainGuard>
  );
}
