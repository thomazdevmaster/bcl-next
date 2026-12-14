"use client";

import { TableRowActions } from "@/components/tables/core/TableRowActions";
import type { TableRowAction } from "@/components/tables/core/table-actions";
import {
  downloadBlob,
  fetchDocumentFile,
} from "@/domains/documents/documentFile";
import {
  buildDocumentShareUrl,
  documentCanShareLink,
} from "@/domains/documents/documentShareUrl";
import type { DocumentRecord } from "@/domains/documents/types";
import { userFacingError } from "@/lib/userMessages";

export function DocumentRowActions({
  record,
  canUpdate,
  canDelete,
  allowStatusOverride = false,
  onView,
  onEdit,
  onDelete,
  onPublish,
  onNotify,
  onError,
  deleteLabel = "Excluir",
}: {
  record: DocumentRecord;
  canUpdate: boolean;
  canDelete: boolean;
  /** Admin: editar metadados/arquivo em qualquer status. */
  allowStatusOverride?: boolean;
  deleteLabel?: string;
  onView: (record: DocumentRecord) => void;
  onEdit: (record: DocumentRecord) => void;
  onDelete: (record: DocumentRecord) => void;
  onPublish: (record: DocumentRecord) => void;
  onNotify: (record: DocumentRecord) => void;
  onError: (message: string) => void;
}) {
  const download = async () => {
    if (!record.hasFile) {
      onError("Este documento não tem arquivo para baixar.");
      return;
    }
    try {
      const file = await fetchDocumentFile(record);
      downloadBlob(file.blob, file.filename);
    } catch (caught) {
      onError(userFacingError(caught, "Não foi possível baixar o arquivo."));
    }
  };

  const copyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(buildDocumentShareUrl(record.id));
    } catch {
      onError("Não foi possível copiar o link.");
    }
  };

  const draft = record.status === "draft";
  const published = !draft;
  const actions: TableRowAction[] = [];

  if (record.hasFile) {
    actions.push({
      id: "view",
      label: `Visualizar ${record.title}`,
      icon: "visibility",
      onSelect: () => onView(record),
    });
    actions.push({
      id: "download",
      label: `Baixar ${record.title}`,
      icon: "download",
      onSelect: () => void download(),
    });
  }
  if (documentCanShareLink(record)) {
    actions.push({
      id: "copy-share-link",
      label: `Copiar link de ${record.title}`,
      hint: "Copie o link para enviar ao destinatário",
      icon: "link",
      onSelect: () => void copyShareLink(),
    });
  }
  if (canUpdate && published && record.hasFile) {
    actions.push({
      id: "notify",
      label: `Enviar nova notificação ${record.title}`,
      icon: "notifications",
      onSelect: () => onNotify(record),
    });
  }
  if (canUpdate && draft) {
    actions.push({
      id: "publish",
      label: `Publicar ${record.title}`,
      icon: "publish",
      onSelect: () => onPublish(record),
    });
  }
  if (canUpdate && (draft || allowStatusOverride)) {
    actions.push({
      id: "edit",
      label: `Editar ${record.title}`,
      icon: "edit",
      onSelect: () => onEdit(record),
    });
  }
  if (canDelete && draft) {
    actions.push({
      id: "delete",
      label: `${deleteLabel} ${record.title}`,
      icon: "delete",
      danger: true,
      onSelect: () => onDelete(record),
    });
  }

  return <TableRowActions actions={actions} />;
}