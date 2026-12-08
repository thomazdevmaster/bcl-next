export type PendencyKind = "document_awareness" | "document_attendance";

export interface PendencyItem {
  kind: PendencyKind;
  documentId: number;
  title: string;
  targetUrl: string;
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
};