"use client";

import { useSearchParams } from "next/navigation";

import { DomainGuard } from "@/components/domain/DomainGuard";
import { DocumentFormEditor } from "@/components/domain/documents/DocumentFormEditor";
import { parseLegalPolicyAttachFromSearchParams } from "@/domains/privacy/legalPolicyDocumentAttach";

export default function NovoDocumentoPage() {
  const searchParams = useSearchParams();
  const legalPolicyAttach = parseLegalPolicyAttachFromSearchParams(searchParams);
  const modo = searchParams.get("modo");
  const agendaRaw = searchParams.get("agendaItemId");
  const agendaItemId = agendaRaw ? Number(agendaRaw) : undefined;
  const hasAgenda =
    agendaItemId != null && Number.isFinite(agendaItemId) && agendaItemId > 0;
  const mode = modo === "lote" ? "create-batch" : "create-single";

  return (
    <DomainGuard resource="documents" action="create">
      <DocumentFormEditor
        mode={mode}
        internalAgendaItemId={hasAgenda ? agendaItemId : undefined}
        attachFlow={
          legalPolicyAttach ? "legalPolicy" : hasAgenda ? "internalAgenda" : undefined
        }
        legalPolicyAttach={legalPolicyAttach ?? undefined}
        returnHref={
          hasAgenda
            ? `/gestao/secretaria/agenda-interna/${agendaItemId}`
            : undefined
        }
      />
    </DomainGuard>
  );
}
