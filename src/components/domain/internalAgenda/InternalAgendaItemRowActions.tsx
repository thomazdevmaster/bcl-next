"use client";

import { TableRowActions } from "@/components/tables/core/TableRowActions";
import type { TableRowAction } from "@/components/tables/core/table-actions";
import { internalAgendaItemDisplayTitle } from "@/domains/internalAgenda/itemListLabels";
import { internalAgendaItemPath } from "@/domains/internalAgenda/itemRoutes";
import type { InternalAgendaItemSummary } from "@/domains/internalAgenda/types";

export function InternalAgendaItemRowActions({
  record,
  canUpdate,
  canDelete,
  allowStatusOverride = false,
  onView,
  onEdit,
  onDelete,
  onCancel,
  onPublish,
  onInvite,
}: {
  record: InternalAgendaItemSummary;
  canUpdate: boolean;
  canDelete: boolean;
  /** Admin: editar dados principais em qualquer status. */
  allowStatusOverride?: boolean;
  onView: (record: InternalAgendaItemSummary) => void;
  onEdit: (record: InternalAgendaItemSummary) => void;
  onDelete: (record: InternalAgendaItemSummary) => void;
  onCancel: (record: InternalAgendaItemSummary) => void;
  onPublish: (record: InternalAgendaItemSummary) => void;
  onInvite: (record: InternalAgendaItemSummary) => void;
}) {
  const title = internalAgendaItemDisplayTitle(record.title);
  const draft = record.status === "draft";
  const published = record.status === "published";
  const cancelled = record.status === "cancelled";
  const editDadosHref = internalAgendaItemPath(record.id, { secao: "dados" });

  const actions: TableRowAction[] = [
    {
      id: "view",
      label: `Visualizar ${title}`,
      icon: "visibility",
      href: internalAgendaItemPath(record.id, {
        secao: published || cancelled ? "publicacao" : "dados",
        visualizar: true,
      }),
      onSelect: () => onView(record),
    },
  ];

  if (canUpdate && draft) {
    actions.push({
      id: "edit",
      label: `Editar ${title}`,
      icon: "edit",
      href: editDadosHref,
      onSelect: () => onEdit(record),
    });
    actions.push({
      id: "publish",
      label: `Publicar ${title}`,
      icon: "publish",
      onSelect: () => onPublish(record),
    });
  }

  if (canUpdate && published) {
    actions.push({
      id: "edit",
      label: `Editar ${title}`,
      icon: "edit",
      href: allowStatusOverride
        ? editDadosHref
        : internalAgendaItemPath(record.id, { secao: "participantes" }),
      onSelect: () => onEdit(record),
    });
    actions.push({
      id: "invite",
      label: `Enviar novo convite ${title}`,
      icon: "mail",
      onSelect: () => onInvite(record),
    });
    actions.push({
      id: "cancel",
      label: `Cancelar ${title}`,
      icon: "event_busy",
      danger: true,
      onSelect: () => onCancel(record),
    });
  }

  if (canUpdate && cancelled && allowStatusOverride) {
    actions.push({
      id: "edit",
      label: `Editar ${title}`,
      icon: "edit",
      href: editDadosHref,
      onSelect: () => onEdit(record),
    });
  }

  if (canDelete && draft) {
    actions.push({
      id: "delete",
      label: `Remover ${title}`,
      icon: "delete",
      danger: true,
      onSelect: () => onDelete(record),
    });
  }

  return <TableRowActions actions={actions} />;
}