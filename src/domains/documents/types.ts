export interface DocumentCategory {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
}

export type DocumentStatus =
  | "draft"
  | "awaiting_publication"
  | "published"
  | "awaiting_signature"
  | "signed"
  | "homologated"
  | "finalized";

export type DocumentSource = "upload" | "generated";

export interface DocumentRecord {
  id: number;
  title: string;
  description?: string | null;
  categoryId: number;
  categoryName?: string;
  notes?: string | null;
  status: DocumentStatus;
  source: DocumentSource;
  hasFile: boolean;
  originalFilename?: string | null;
  fileUrl?: string | null;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
}

export const DOCUMENT_STATUS_LABEL: Record<DocumentStatus, string> = {
  draft: "Rascunho",
  awaiting_publication: "Aguardando publicação",
  published: "Publicado",
  awaiting_signature: "Aguardando assinatura",
  signed: "Assinado",
  homologated: "Homologado",
  finalized: "Finalizado",
};

export const DOCUMENT_STATUS_OPTIONS = (
  Object.entries(DOCUMENT_STATUS_LABEL) as [DocumentStatus, string][]
).map(([value, label]) => ({ value, label, icon: "description" }));