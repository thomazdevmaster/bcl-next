"use client";

import { createColumnHelper } from "@tanstack/react-table";

import { tableFeatures } from "@/components/tables/core/table-features";
import type { TableColumnDef } from "@/components/tables/core/table-features";
import {
  internalAgendaItemDisplayTitle,
  internalAgendaStatusLabel,
  internalAgendaVisibilityLabel,
} from "@/domains/internalAgenda/itemListLabels";
import {
  internalAgendaWhenDisplay,
  internalAgendaWhenToneClass,
} from "@/domains/internalAgenda/scheduleDisplay";
import type { InternalAgendaItemSummary } from "@/domains/internalAgenda/types";

import { InternalAgendaParticipantCountCell } from "./InternalAgendaParticipantCountCell";

const columnHelper = createColumnHelper<
  typeof tableFeatures,
  InternalAgendaItemSummary
>();

export function createInternalAgendaItemsTableColumns(): TableColumnDef<InternalAgendaItemSummary>[] {
  return [
    columnHelper.accessor((row) => internalAgendaItemDisplayTitle(row.title), {
      id: "title",
      header: "Título",
      meta: { filterVariant: "text" },
      cell: ({ row }) => (
        <span className="font-medium text-[var(--foreground)]">
          {internalAgendaItemDisplayTitle(row.original.title)}
        </span>
      ),
    }),
    columnHelper.accessor((row) => row.categoryName ?? "", {
      id: "categoryName",
      header: "Categoria",
      meta: { filterVariant: "select" },
      filterFn: "includesAnyString",
      cell: ({ row }) => {
        const name = row.original.categoryName;
        if (!name) return "—";
        const icon = row.original.categoryIcon?.trim();
        return (
          <span className="inline-flex max-w-[14rem] items-center gap-1.5 break-words">
            {icon ? (
              <span
                className="material-icons shrink-0 text-base text-[var(--muted)]"
                aria-hidden
              >
                {icon}
              </span>
            ) : null}
            {name}
          </span>
        );
      },
    }),
    columnHelper.accessor(
      (row) => {
        if (!row.startsAt) return undefined;
        const date = new Date(row.startsAt);
        return Number.isNaN(date.getTime()) ? undefined : date.getTime();
      },
      {
        id: "startsAt",
        header: "Quando",
        meta: { filterVariant: "datetime" },
        cell: ({ row }) => {
          const display = internalAgendaWhenDisplay({
            startsAt: row.original.startsAt,
            status: row.original.status,
          });
          return (
            <span
              className={`inline-block whitespace-nowrap text-sm ${internalAgendaWhenToneClass[display.tone]}`}
              title={display.title}
            >
              {display.label}
            </span>
          );
        },
      },
    ),
    columnHelper.accessor((row) => internalAgendaVisibilityLabel(row.visibility), {
      id: "visibility",
      header: "Visibilidade",
      meta: { filterVariant: "select" },
      filterFn: "includesAnyString",
      cell: ({ row }) =>
        internalAgendaVisibilityLabel(row.original.visibility),
    }),
    columnHelper.accessor(
      (row) => internalAgendaStatusLabel(row.status),
      {
        id: "status",
        header: "Status",
        meta: { filterVariant: "select" },
        filterFn: "includesAnyString",
        cell: ({ row }) => internalAgendaStatusLabel(row.original.status),
      },
    ),
    columnHelper.accessor((row) => row.participantCount, {
      id: "participantCount",
      header: "Participantes",
      meta: { filterVariant: "range" },
      cell: ({ row }) => (
        <InternalAgendaParticipantCountCell
          itemId={row.original.id}
          itemTitle={row.original.title}
          count={row.original.participantCount}
        />
      ),
    }),
    columnHelper.accessor((row) => row.documentCount ?? 0, {
      id: "documentCount",
      header: "Documentos",
      meta: { filterVariant: "range" },
      cell: ({ row }) =>
        (row.original.documentCount ?? 0).toLocaleString("pt-BR"),
    }),
    columnHelper.accessor((row) => row.pollQuestionsCount ?? 0, {
      id: "pollQuestionsCount",
      header: "Perguntas",
      meta: { filterVariant: "range" },
      cell: ({ row }) =>
        (row.original.pollQuestionsCount ?? 0).toLocaleString("pt-BR"),
    }),
  ] as TableColumnDef<InternalAgendaItemSummary>[];
}