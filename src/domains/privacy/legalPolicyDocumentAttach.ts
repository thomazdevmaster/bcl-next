import {
  patchDocumentPublicationFields,
  publishDocument,
} from "@/domains/documents/api";
import { legalPortalPathForDocumentCode } from "@/domains/documents/legalContent";

import { updateLegalAcceptancePolicy } from "./api";

export type LegalPolicyAttach = {
  policyId: number;
  code: string;
  title: string;
};

export const PRIVACY_POLICIES_TAB_HREF = "/gestao/privacidade?aba=policies";

export function parseLegalPolicyAttachFromSearchParams(
  params: Pick<URLSearchParams, "get">,
): LegalPolicyAttach | null {
  const idRaw = params.get("politicaAceiteId");
  const code = params.get("codigoPolitica")?.trim();
  if (!idRaw || !code) return null;
  const policyId = Number(idRaw);
  if (!Number.isFinite(policyId) || policyId <= 0) return null;
  return {
    policyId,
    code: code.toUpperCase(),
    title: params.get("tituloPolitica")?.trim() ?? "",
  };
}

function attachQuery(row: Pick<LegalPolicyAttach, "policyId" | "code" | "title">) {
  const params = new URLSearchParams({
    politicaAceiteId: String(row.policyId),
    codigoPolitica: row.code,
  });
  if (row.title.trim()) {
    params.set("tituloPolitica", row.title.trim());
  }
  return params.toString();
}

export function legalPolicyUploadHref(
  row: Pick<LegalPolicyAttach, "policyId" | "code" | "title">,
): string {
  return `/gestao/secretaria/documentos/novo?${attachQuery(row)}`;
}

export function legalPolicyFromTemplateHref(
  row: Pick<LegalPolicyAttach, "policyId" | "code" | "title">,
): string {
  const params = new URLSearchParams(attachQuery(row));
  params.set("visibilidade", "public_legal");
  return `/gestao/secretaria/documentos/gerar?${params.toString()}`;
}

/** Publicação jurídica no portal — sem notificação em massa. */
export function publishLegalPortalDocument(documentId: number) {
  return publishDocument(documentId, {
    sendNotification: false,
    requiresAwareness: false,
    requiresAttendance: false,
    audience: {
      roleKeys: [],
      userIds: [],
      boardMembers: false,
      associateCategoryIds: [],
    },
  });
}

export async function finalizeLegalPolicyDocumentLink(
  documentId: number,
  attach: Pick<LegalPolicyAttach, "policyId" | "code">,
): Promise<void> {
  await patchDocumentPublicationFields(documentId, {
    visibility: "public_legal",
    documentCode: attach.code,
  });
  const portalPath = legalPortalPathForDocumentCode(attach.code);
  await updateLegalAcceptancePolicy(attach.policyId, {
    documentId,
    ...(portalPath ? { portalPath } : {}),
  });
}