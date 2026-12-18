import { safeAppReturnPath } from "@/lib/safeReturnPath";
import { toAbsoluteShareUrl } from "@/lib/shareMetadata";

export const DOCUMENT_MODAL_QUERY_PARAM = "documento";

/** Entrada curta do link compartilhado (redireciona para a modal na área logada). */
export function documentSharePath(documentId: number): string {
  return `/documentos/${encodeURIComponent(String(documentId))}`;
}

/** Página com lista + modal do documento (sem depender do histórico do navegador). */
/** Lista da secretaria com o modal de visualização (inclui histórico de destinatários). */
export function buildGestaoDocumentViewerPath(documentId: number): string {
  const params = new URLSearchParams();
  params.set("aba", "documentos");
  params.set(DOCUMENT_MODAL_QUERY_PARAM, String(documentId));
  return `/gestao/secretaria/documentos?${params.toString()}`;
}

export function buildDocumentModalHostPath(
  documentId: number,
  returnPath?: string | null,
): string {
  const params = new URLSearchParams();
  params.set(DOCUMENT_MODAL_QUERY_PARAM, String(documentId));
  const safeReturn = safeAppReturnPath(returnPath);
  if (safeReturn) params.set("voltar", safeReturn);
  return `/minhas-pendencias?${params.toString()}`;
}

export function parseDocumentIdFromModalHost(
  value: string | null | undefined,
): number | null {
  const trimmed = value?.trim();
  if (!trimmed || !/^\d+$/.test(trimmed)) return null;
  const id = Number(trimmed);
  return Number.isFinite(id) && id > 0 ? id : null;
}

/** Link absoluto para enviar por WhatsApp ou outro canal externo. */
export function buildDocumentShareUrl(documentId: number): string {
  return toAbsoluteShareUrl(documentSharePath(documentId));
}

/** Documento publicado (não rascunho) com arquivo — link abre o viewer autenticado. */
export function documentCanShareLink(record: {
  status: string;
  hasFile: boolean;
}): boolean {
  return record.status !== "draft" && record.hasFile;
}