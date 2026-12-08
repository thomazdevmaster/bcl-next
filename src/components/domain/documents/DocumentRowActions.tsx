"use client";

import { TableRowActions } from "@/components/tables/core/TableRowActions";
import type { TableRowAction } from "@/components/tables/core/table-actions";
import {
  downloadBlob,
  fetchDocumentFile,
} from "@/domains/documents/documentFile";
import type { DocumentRecord } from "@/domains/documents/types";
import { userFacingError } from "@/lib/userMessages";

export function DocumentRowActions({
  record,
  canUpdate,
  canDelete,
  onView,
  onEdit,
  onDelete,
  onError,
}: {
  record: DocumentRecord;
  canUpdate: boolean;
  canDelete: boolean;
  onView: (record: DocumentRecord) => void;
  onEdit: (record: DocumentRecord) => void;
  onDelete: (record: DocumentRecord) => void;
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

  const draft = record.status === "draft";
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
  if (canUpdate && draft) {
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
      label: `Excluir ${record.title}`,
      icon: "delete",
      danger: true,
      onSelect: () => onDelete(record),
    });
  }

  return <TableRowActions actions={actions} />;
}