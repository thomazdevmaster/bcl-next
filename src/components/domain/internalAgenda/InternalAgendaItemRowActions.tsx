"use client";

import { TableRowActions } from "@/components/tables/core/TableRowActions";
import type { TableRowAction } from "@/components/tables/core/table-actions";
import { internalAgendaItemDisplayTitle } from "@/domains/internalAgenda/itemListLabels";
import type { InternalAgendaItemSummary } from "@/domains/internalAgenda/types";

const itemHref = (id: number, secao?: string) => {
  const base = `/gestao/secretaria/agenda-interna/${id}`;
  if (!secao) return base;
  return `${base}?secao=${secao}`;
};

export function InternalAgendaItemRowActions({
  record,
  canUpdate,
  canDelete,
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

  const actions: TableRowAction[] = [
    {
      id: "view",
      label: `Visualizar ${title}`,
      icon: "visibility",
      href: itemHref(
        record.id,
        published || cancelled ? "publicacao" : "dados",
      ),
      onSelect: () => onView(record),
    },
  ];

  if (canUpdate && draft) {
    actions.push({
      id: "edit",
      label: `Editar ${title}`,
      icon: "edit",
      href: itemHref(record.id, "dados"),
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
      href: itemHref(record.id, "documentos"),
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