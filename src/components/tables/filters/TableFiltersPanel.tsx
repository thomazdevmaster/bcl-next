"use client";

import { useSelector } from "@tanstack/react-store";
import { useMemo, useState } from "react";
import type { ReactTable, RowData } from "@tanstack/react-table";

import type { TableColumnPresentation } from "../core/tableColumnPresentation";
import type { TableState } from "../core/table-features";
import { tableFeatures } from "../core/table-features";
import { isColumnFilterActive } from "../columns/columnFilterActive";
import { tableButtonMotion, tableIconMotion } from "../core/tableMotion";
import { TableColumnFilter } from "./TableColumnFilter";
import {
  columnShowsInFilterPanel,
  filterVariantLabel,
} from "./tableFilterPanelColumns";

type TableInstance<TData extends RowData> = ReactTable<
  typeof tableFeatures,
  TData,
  TableState
>;

function usePanelColumns<TData extends RowData>(
  table: TableInstance<TData>,
  columnPresentations: Record<string, TableColumnPresentation>,
) {
  useSelector(table.store, (state) => state.columnVisibility);
  useSelector(table.store, (state) => state.columnFilters);
  return useMemo(
    () =>
      table
        .getAllLeafColumns()
        .filter((column) => columnShowsInFilterPanel(column, columnPresentations)),
    [table, columnPresentations],
  );
}

export function countTableFiltersPanelActives<TData extends RowData>(
  table: TableInstance<TData>,
  columnPresentations: Record<string, TableColumnPresentation>,
): number {
  const panelColumns = table
    .getAllLeafColumns()
    .filter((column) => columnShowsInFilterPanel(column, columnPresentations));
  return panelColumns.filter((column) => isColumnFilterActive(column)).length;
}

export function TableFiltersPanelToggleButton({
  expanded,
  onToggle,
  activeCount,
  className = "",
}: {
  expanded: boolean;
  onToggle: () => void;
  activeCount: number;
  className?: string;
}) {
  const summary =
    activeCount === 0
      ? "Filtros por coluna"
      : `${activeCount} filtro${activeCount === 1 ? "" : "s"} ativo${activeCount === 1 ? "" : "s"}`;

  return (
    <button
      type="button"
      aria-expanded={expanded}
      onClick={onToggle}
      className={`inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--input)] px-3 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--accent)] hover:text-[var(--accent-foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] ${tableButtonMotion} ${className}`}
    >
      <span className="material-icons text-base text-[var(--muted)]" aria-hidden="true">
        filter_list
      </span>
      {summary}
      <span
        className={`material-icons text-base text-[var(--muted)] ${expanded ? "rotate-180" : ""} ${tableIconMotion}`}
        aria-hidden="true"
      >
        expand_more
      </span>
    </button>
  );
}

export function TableFiltersPanelContent<TData extends RowData>({
  table,
  columnPresentations,
  resetKey,
  enabled = true,
}: {
  table: TableInstance<TData>;
  columnPresentations: Record<string, TableColumnPresentation>;
  resetKey?: number;
  enabled?: boolean;
}) {
  const panelColumns = usePanelColumns(table, columnPresentations);
  if (!enabled || panelColumns.length === 0) return null;

  return (
    <div
      role="region"
      aria-label="Filtros por coluna"
      className="grid grid-cols-1 gap-2 border-t border-[var(--border)] pt-2 min-[960px]:grid-cols-3 min-[1280px]:grid-cols-4 min-[1600px]:grid-cols-5"
    >
      {panelColumns.map((column) => {
        const label =
          typeof column.columnDef.header === "string"
            ? column.columnDef.header
            : column.id;
        const variant = column.columnDef.meta?.filterVariant;
        return (
          <div
            key={column.id}
            className="flex min-w-0 flex-col gap-1 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--card-secondary)] p-2"
          >
            <p className="truncate text-xs font-semibold text-[var(--foreground)]">
              {label}
              <span className="sr-only"> — {filterVariantLabel(variant)}</span>
            </p>
            <TableColumnFilter
              column={column}
              columnLabel={label}
              resetKey={resetKey}
              layout="panel"
            />
          </div>
        );
      })}
    </div>
  );
}

/** Layout legado: botão em largura total acima do painel (mobile). */
export function TableFiltersPanel<TData extends RowData>({
  table,
  columnPresentations,
  resetKey,
  enabled = true,
}: {
  table: TableInstance<TData>;
  columnPresentations: Record<string, TableColumnPresentation>;
  resetKey?: number;
  enabled?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const panelColumns = usePanelColumns(table, columnPresentations);
  const activeCount = panelColumns.filter((column) =>
    isColumnFilterActive(column),
  ).length;

  if (!enabled || panelColumns.length === 0) return null;

  return (
    <div className="border-t border-[var(--border)] py-2 min-[960px]:hidden">
      <TableFiltersPanelToggleButton
        expanded={expanded}
        onToggle={() => setExpanded((current) => !current)}
        activeCount={activeCount}
        className="w-full border-0 bg-transparent px-1 hover:bg-[var(--accent)]"
      />
      {expanded ? (
        <TableFiltersPanelContent
          table={table}
          columnPresentations={columnPresentations}
          resetKey={resetKey}
          enabled={enabled}
        />
      ) : null}
    </div>
  );
}