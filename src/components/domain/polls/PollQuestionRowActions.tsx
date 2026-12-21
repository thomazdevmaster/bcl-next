"use client";

import { TableRowActions } from "@/components/tables/core/TableRowActions";
import type { TableRowAction } from "@/components/tables/core/table-actions";
import type { PollRecord, PollStatus } from "@/domains/polls/types";

function isClosed(status: PollStatus): boolean {
  return status === "closed" || status === "results_revealed";
}

function canEditRecord(record: PollRecord, allowStatusOverride: boolean): boolean {
  if (allowStatusOverride) return true;
  return record.status === "draft";
}

function canDeleteRecord(record: PollRecord, allowStatusOverride: boolean): boolean {
  return canEditRecord(record, allowStatusOverride);
}

export function PollQuestionRowActions({
  record,
  canUpdate,
  canClose,
  allowStatusOverride = false,
  publishBusy,
  editBusy,
  onPreview,
  onResult,
  onEdit,
  onPublish,
  onClose,
  onDelete,
  onCancel,
}: {
  record: PollRecord;
  canUpdate: boolean;
  canClose?: boolean;
  allowStatusOverride?: boolean;
  publishBusy?: boolean;
  editBusy?: boolean;
  onPreview?: (record: PollRecord) => void;
  onResult?: (record: PollRecord) => void;
  onEdit?: (record: PollRecord) => void;
  onPublish?: (record: PollRecord) => void;
  onClose?: (record: PollRecord) => void;
  onDelete?: (record: PollRecord) => void;
  onCancel?: (record: PollRecord) => void;
}) {
  const label = record.title?.trim() || record.question.trim() || `#${record.id}`;
  const closed = isClosed(record.status);
  const actions: TableRowAction[] = [];

  if (record.status === "results_revealed" && onResult) {
    actions.push({
      id: "result",
      label: `Ver resultado de ${label}`,
      icon: "leaderboard",
      onSelect: () => onResult(record),
    });
  } else if (
    (record.status === "published" || record.status === "closed") &&
    onPreview
  ) {
    actions.push({
      id: "preview",
      label:
        record.status === "closed"
          ? `Ver prévia de ${label}`
          : `Ver prévia de ${label}`,
      icon: "visibility",
      onSelect: () => onPreview(record),
    });
  }

  if (canUpdate && onEdit && canEditRecord(record, allowStatusOverride)) {
    actions.push({
      id: "edit",
      label: `Editar ${label}`,
      icon: "edit",
      disabled: editBusy,
      disabledTitle: "Abrindo…",
      onSelect: () => onEdit(record),
    });
  }

  if (canUpdate && record.status === "draft" && onPublish) {
    actions.push({
      id: "publish",
      label: `Publicar ${label}`,
      icon: "publish",
      disabled: publishBusy,
      disabledTitle: "Publicando…",
      onSelect: () => onPublish(record),
    });
  }

  if (canClose && record.status === "published" && onClose) {
    actions.push({
      id: "close",
      label: `Encerrar ${label}`,
      icon: "lock",
      onSelect: () => onClose(record),
    });
  }

  if (canUpdate && record.status === "published" && onCancel) {
    actions.push({
      id: "cancel",
      label: `Cancelar ${label}`,
      icon: "cancel",
      danger: true,
      onSelect: () => onCancel(record),
    });
  }

  if (canUpdate && onDelete && canDeleteRecord(record, allowStatusOverride)) {
    actions.push({
      id: "delete",
      label: `Excluir ${label}`,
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