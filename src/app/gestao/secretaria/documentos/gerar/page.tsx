"use client";

import { useSearchParams } from "next/navigation";

import { DomainGuard } from "@/components/domain/DomainGuard";
import { DocumentFromTemplateEditor } from "@/components/domain/documents/DocumentFromTemplateEditor";
import {
  PRIVACY_POLICIES_TAB_HREF,
  parseLegalPolicyAttachFromSearchParams,
} from "@/domains/privacy/legalPolicyDocumentAttach";
import type { DocumentVisibility } from "@/domains/documents/types";

export default function GerarDocumentoTemplatePage() {
  const searchParams = useSearchParams();
  const legalPolicyAttach = parseLegalPolicyAttachFromSearchParams(searchParams);
  const visibilityParam = searchParams.get("visibilidade");
  const initialVisibility: DocumentVisibility | undefined =
    visibilityParam === "public_legal" ||
    visibilityParam === "public_transparency" ||
    visibilityParam === "internal"
      ? visibilityParam
      : legalPolicyAttach
        ? "public_legal"
        : undefined;

  return (
    <DomainGuard resource="documents" action="create">
      <DocumentFromTemplateEditor
        legalPolicyAttach={legalPolicyAttach ?? undefined}
        initialVisibility={initialVisibility}
        initialTitle={legalPolicyAttach?.title}
        initialDocumentCode={legalPolicyAttach?.code}
        returnHref={legalPolicyAttach ? PRIVACY_POLICIES_TAB_HREF : undefined}
      />
    </DomainGuard>
  );
}
