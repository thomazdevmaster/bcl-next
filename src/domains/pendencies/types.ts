export type PendencyKind =
  | "document_awareness"
  | "document_attendance"
  | "poll_vote"
  | "privacy_request";

export interface PendencyItem {
  kind: PendencyKind;
  title: string;
  targetUrl: string;
  /** Presente em pendências de documento. */
  documentId?: number;
  /** Presente em pendências de enquete. */
  pollId?: number;
  /** Presente em pendências de solicitação LGPD (secretário/admin). */
  privacyRequestId?: number;
  deadline?: string | null;
}

export interface PendenciesResponse {
  count: number;
  items: PendencyItem[];
}

export const PENDENCIES_CHANGED_EVENT = "bcl:pendencies-changed";

export function notifyPendenciesChanged(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(PENDENCIES_CHANGED_EVENT));
}

export const PENDENCY_KIND_LABEL: Record<PendencyKind, string> = {
  document_awareness: "Ciência de documento",
  document_attendance: "Confirmação de presença",
  poll_vote: "Voto em enquete",
  privacy_request: "Solicitação LGPD",
};

export function pendencyItemKey(item: PendencyItem): string {
  if (item.kind === "poll_vote") {
    return `${item.kind}-${item.pollId ?? item.targetUrl}`;
  }
  if (item.kind === "privacy_request") {
    return `${item.kind}-${item.privacyRequestId ?? item.targetUrl}`;
  }
  return `${item.kind}-${item.documentId ?? item.targetUrl}`;
}
