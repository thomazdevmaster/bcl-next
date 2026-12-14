"use client";

import { TableRowActions } from "@/components/tables/core/TableRowActions";
import type { TableRowAction } from "@/components/tables/core/table-actions";
import type { PollRecord } from "@/domains/polls/types";

function pollHasNoProgress(record: PollRecord): boolean {
  return record.status === "draft" || record.respondedCount === 0;
}

export function PollQuestionRowActions({
  record,
  canUpdate,
  allowStatusOverride = false,
  publishBusy,
  editBusy,
  onEdit,
  onPublish,
  onDelete,
  onCancel,
}: {
  record: PollRecord;
  canUpdate: boolean;
  /** Admin: editar pergunta em qualquer status (incl. com votos). */
  allowStatusOverride?: boolean;
  publishBusy?: boolean;
  editBusy?: boolean;
  onEdit: (record: PollRecord) => void;
  onPublish: (record: PollRecord) => void;
  onDelete: (record: PollRecord) => void;
  onCancel?: (record: PollRecord) => void;
}) {
  if (
    !canUpdate ||
    (!allowStatusOverride &&
      (record.status === "cancelled" || record.status === "results_revealed"))
  ) {
    return null;
  }

  const label = record.title?.trim() || record.question.trim() || `#${record.id}`;
  const editable = allowStatusOverride || pollHasNoProgress(record);
  const actions: TableRowAction[] = [];

  if (editable) {
    actions.push({
      id: "edit",
      label: `Editar ${label}`,
      icon: "edit",
      disabled: editBusy,
      disabledTitle: "Abrindo…",
      onSelect: () => onEdit(record),
    });
  }

  if (record.status === "draft") {
    actions.push({
      id: "publish",
      label: `Publicar ${label}`,
      icon: "publish",
      disabled: publishBusy,
      disabledTitle: "Publicando…",
      onSelect: () => onPublish(record),
    });
  }

  if (record.status === "published" && onCancel) {
    actions.push({
      id: "cancel",
      label: `Cancelar ${label}`,
      icon: "cancel",
      danger: true,
      onSelect: () => onCancel(record),
    });
  }

  if (editable) {
    actions.push({
      id: "delete",
      label: `Remover ${label}`,
      icon: "delete",
      danger: true,
      onSelect: () => onDelete(record),
    });
  }

  if (actions.length === 0) {
    return null;
  }

  return <TableRowActions actions={actions} />;
}
