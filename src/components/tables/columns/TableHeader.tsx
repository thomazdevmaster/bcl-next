"use client";

import { Subscribe } from "@tanstack/react-table";
import type { Header, ReactTable } from "@tanstack/react-table";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useSelector } from "@tanstack/react-store";
import { useState } from "react";
import type { CSSProperties } from "react";
import type { RowData } from "@tanstack/react-table";
import { TableColumnOptionsDialog } from "../dialogs/TableColumnOptionsDialog";
import { TableColumnFilter } from "../filters/TableColumnFilter";
import { tableFeatures } from "../core/table-features";
import type { TableState } from "../core/table-features";
import { getColumnPinningStyles } from "./tablePinningStyles";
import { DEFAULT_COLUMN_PRESENTATION } from "../core/tableColumnPresentation";
import type { TableColumnPresentation } from "../core/tableColumnPresentation";
import { isCompactTableColumnHeader } from "../core/tableColumnHeaderLayout";
import { tableButtonMotion, tableIconMotion, tableSortableMotion } from "../core/tableMotion";

type TableInstance<TData extends RowData> = ReactTable<typeof tableFeatures, TData, TableState>;

export function TableHeader<TData extends RowData>({
  header,
  table,
  columnLabel,
  canReorder = true,
  resetKey,
  columnSizes,
  columnPresentation,
  onColumnPresentationChange,
  compact = false,
}: {
  header: Header<typeof tableFeatures, TData, unknown>;
  table: TableInstance<TData>;
  columnLabel: string;
  canReorder?: boolean;
  resetKey?: number;
  columnSizes: Record<string, number>;
  columnPresentation?: TableColumnPresentation;
  onColumnPresentationChange: (presentation: TableColumnPresentation) => void;
  compact?: boolean;
}) {
  const { attributes, isDragging, listeners, setNodeRef, transform } = useSortable({
    id: header.column.id,
    disabled: !canReorder,
  });
  const column = header.column;
  const [optionsOpen, setOptionsOpen] = useState(false);
  useSelector(table.atoms.columnSizing, (sizing) => sizing[column.id]);
  const minSize = column.columnDef.minSize ?? table.getDefaultColumnDef().minSize ?? 20;
  const maxSize = column.columnDef.maxSize ?? table.getDefaultColumnDef().maxSize ?? Number.MAX_SAFE_INTEGER;
  const hasColumnOptions = canReorder || column.getCanPin() || column.getCanGroup() || column.getCanResize();
  const displaySize = columnSizes[column.id] ?? column.getSize();
  const narrowHeader =
    compact || isCompactTableColumnHeader(displaySize);
  const pinningStyles = getColumnPinningStyles(column, table, columnSizes);
  const style: CSSProperties = {
    ...pinningStyles,
    background: undefined,
    opacity: isDragging ? 0.75 : 1,
    transform: CSS.Translate.toString(transform),
    whiteSpace: narrowHeader ? undefined : "nowrap",
    width: `calc(var(--header-${header.id}-size) * 1px)`,
    zIndex: isDragging ? 3 : pinningStyles.zIndex,
  };
  const filterLayout = narrowHeader ? "inline" : "stacked";

  return (
    <Subscribe source={table.store} selector={(state) => ({ grouping: state.grouping })}>
      {() => (
        <th
          ref={setNodeRef}
          style={style}
          colSpan={header.colSpan}
          aria-sort={
            header.isPlaceholder || !column.getIsSorted()
              ? undefined
              : column.getIsSorted() === "asc"
                ? "ascending"
                : "descending"
          }
          className={`relative border-b border-r border-[var(--border)] bg-[var(--table-header-bg)] p-3 text-left align-top text-xs font-semibold uppercase tracking-wide text-[var(--table-header-fg)] ${tableSortableMotion}`}
        >
          {header.isPlaceholder ? null : (
            <div className="min-w-0 overflow-hidden">
              <div className="flex min-h-11 items-center gap-1 text-[var(--table-header-fg)]">
                {canReorder && !narrowHeader && (
                  <button
                    type="button"
                    {...attributes}
                    {...listeners}
                    aria-label={`Reordenar coluna ${columnLabel}`}
                    title="Arraste para reordenar"
                    className="inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius)] text-[var(--table-header-fg)] hover:bg-[var(--accent)] active:cursor-grabbing"
                  >
                    <span className="material-icons text-base" aria-hidden="true">
                      drag_indicator
                    </span>
                  </button>
                )}
                {column.getCanSort() ? (
                  <button
                    type="button"
                    aria-label={`Ordenar por ${columnLabel}`}
                    title={
                      column.getIsSorted() === "asc"
                        ? "Ordem crescente"
                        : column.getIsSorted() === "desc"
                          ? "Ordem decrescente"
                          : columnLabel
                    }
                    onClick={column.getToggleSortingHandler()}
                    className={`group flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-0.5 text-left hover:text-[var(--color-brand-strong)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] ${tableButtonMotion}`}
                  >
                    <span className="min-w-0 truncate">
                      <table.FlexRender header={header} />
                    </span>
                    {column.getIsSorted() && (
                      <span
                        className={`material-icons shrink-0 text-base ${tableIconMotion} ${column.getIsSorted() === "desc" ? "rotate-180" : ""}`}
                        aria-hidden="true"
                      >
                        arrow_upward
                      </span>
                    )}
                  </button>
                ) : (
                  <span
                    className="flex min-h-11 min-w-0 flex-1 items-center truncate"
                    title={columnLabel}
                  >
                    <table.FlexRender header={header} />
                  </span>
                )}
                {narrowHeader && column.getCanFilter() && (
                  <TableColumnFilter
                    column={column}
                    columnLabel={columnLabel}
                    resetKey={resetKey}
                    layout={filterLayout}
                  />
                )}
                {hasColumnOptions && (
                  <button
                    type="button"
                    aria-label={`Opções da coluna ${columnLabel}`}
                    aria-haspopup="dialog"
                    aria-expanded={optionsOpen}
                    onClick={() => setOptionsOpen(true)}
                    className={`group inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius)] text-[var(--table-header-fg)] hover:bg-[var(--accent)] hover:text-[var(--accent-foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] ${tableButtonMotion}`}
                  >
                    <span
                      className={`material-icons text-base group-hover:rotate-45 motion-reduce:group-hover:rotate-0 ${tableIconMotion}`}
                      aria-hidden="true"
                    >
                      settings
                    </span>
                  </button>
                )}
              </div>
              {!narrowHeader && column.getCanFilter() && (
                <TableColumnFilter
                  column={column}
                  columnLabel={columnLabel}
                  resetKey={resetKey}
                  layout={filterLayout}
                />
              )}
            </div>
          )}
          {hasColumnOptions && (
            <TableColumnOptionsDialog
              open={optionsOpen}
              onClose={() => setOptionsOpen(false)}
              column={column}
              table={table}
              columnLabel={columnLabel}
              displaySize={displaySize}
              columnPresentation={columnPresentation ?? DEFAULT_COLUMN_PRESENTATION}
              onColumnPresentationChange={onColumnPresentationChange}
              minSize={minSize}
              maxSize={maxSize}
            />
          )}
          {header.column.getCanResize() ? (
            <div
              role="separator"
              aria-orientation="vertical"
              aria-label={`Redimensionar coluna ${columnLabel}`}
              onDoubleClick={() => header.column.resetSize()}
              onMouseDown={header.getResizeHandler()}
              onTouchStart={header.getResizeHandler()}
              className={`absolute right-0 top-0 z-10 h-full w-2 translate-x-1/2 cursor-col-resize touch-none select-none hover:bg-[var(--primary)]/35 ${
                header.column.getIsResizing() ? "bg-[var(--primary)]/50" : "bg-transparent"
              }`}
            />
          ) : null}
        </th>
      )}
    </Subscribe>
  );
}
