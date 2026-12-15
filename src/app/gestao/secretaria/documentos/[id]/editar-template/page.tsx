"use client";

import { useParams } from "next/navigation";

import { DomainGuard } from "@/components/domain/DomainGuard";
import { DocumentFromTemplateEditor } from "@/components/domain/documents/DocumentFromTemplateEditor";

export default function EditarDocumentoTemplatePage() {
  const params = useParams<{ id: string }>();
  const documentId = Number(params?.id);
  const validId = Number.isFinite(documentId) && documentId > 0 ? documentId : undefined;

  return (
    <DomainGuard resource="documents" action="update">
      <DocumentFromTemplateEditor
        regenerateDocumentId={validId}
        returnHref={
          validId
            ? `/gestao/secretaria/documentos/${validId}/editar`
            : undefined
        }
      />
    </DomainGuard>
  );
}