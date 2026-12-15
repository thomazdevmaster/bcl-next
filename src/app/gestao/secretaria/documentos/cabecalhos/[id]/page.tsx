"use client";

import { useParams } from "next/navigation";

import { DomainGuard } from "@/components/domain/DomainGuard";
import { DocumentHeaderEditor } from "@/components/domain/documents/DocumentHeaderEditor";

export default function EditarCabecalhoDocumentoPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params?.id);
  return (
    <DomainGuard resource="document_templates" action="update">
      <DocumentHeaderEditor fragmentId={Number.isFinite(id) ? id : undefined} />
    </DomainGuard>
  );
}
