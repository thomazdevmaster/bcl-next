"use client";

import { TableRowActions } from "@/components/tables/core/TableRowActions";
import type { TableRowAction } from "@/components/tables/core/table-actions";
import type { PollRecord } from "@/domains/polls/types";

export function PollQuestionRowActions({
  record,
  canUpdate,
  publishBusy,
  editBusy,
  onEdit,
  onPublish,
  onDelete,
}: {
  record: PollRecord;
  canUpdate: boolean;
  publishBusy?: boolean;
  editBusy?: boolean;
  onEdit: (record: PollRecord) => void;
  onPublish: (record: PollRecord) => void;
  onDelete: (record: PollRecord) => void;
}) {
  if (!canUpdate || record.status !== "draft") {
    return null;
  }

  const label = record.title?.trim() || record.question.trim() || `#${record.id}`;
  const actions: TableRowAction[] = [
    {
      id: "edit",
      label: `Editar ${label}`,
      icon: "edit",
      disabled: editBusy,
      disabledTitle: "Abrindo…",
      onSelect: () => onEdit(record),
    },
    {
      id: "publish",
      label: `Publicar ${label}`,
      icon: "publish",
      disabled: publishBusy,
      disabledTitle: "Publicando…",
      onSelect: () => onPublish(record),
    },
    {
      id: "delete",
      label: `Remover ${label}`,
      icon: "delete",
      danger: true,
      onSelect: () => onDelete(record),
    },
  ];

  return <TableRowActions actions={actions} />;
}