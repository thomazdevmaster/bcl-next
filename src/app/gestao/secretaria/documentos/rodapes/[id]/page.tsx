"use client";

import { useParams } from "next/navigation";

import { DomainGuard } from "@/components/domain/DomainGuard";
import { DocumentFooterEditor } from "@/components/domain/documents/DocumentFooterEditor";

export default function EditarRodapeDocumentoPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params?.id);
  return (
    <DomainGuard resource="document_templates" action="update">
      <DocumentFooterEditor fragmentId={Number.isFinite(id) ? id : undefined} />
    </DomainGuard>
  );
}
