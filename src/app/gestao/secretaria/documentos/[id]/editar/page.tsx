"use client";

import { useParams } from "next/navigation";

import { DomainGuard } from "@/components/domain/DomainGuard";
import { DocumentFormEditor } from "@/components/domain/documents/DocumentFormEditor";
import { useAuth } from "@/contexts/AuthContext";
import { adminOverridesCatalogStatus } from "@/core/auth/permissions";

export default function EditarDocumentoPage() {
  const params = useParams<{ id: string }>();
  const { roles } = useAuth();
  const documentId = Number(params?.id);

  return (
    <DomainGuard resource="documents" action="update">
      <DocumentFormEditor
        mode="edit"
        documentId={Number.isFinite(documentId) ? documentId : undefined}
        allowStatusOverride={adminOverridesCatalogStatus(roles)}
      />
    </DomainGuard>
  );
}
