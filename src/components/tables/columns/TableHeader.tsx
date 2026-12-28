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
import { tableFeatures } from "../core/table-features";
import type { TableState } from "../core/table-features";
import { getColumnPinningStyles } from "./tablePinningStyles";
import { DEFAULT_COLUMN_PRESENTATION } from "../core/tableColumnPresentation";
import type { TableColumnPresentation } from "../core/tableColumnPresentation";
import { tableButtonMotion, tableIconMotion, tableSortableMotion } from "../core/tableMotion";

type TableInstance<TData extends RowData> = ReactTable<typeof tableFeatures, TData, TableState>;

/** Desktop: ícones ~11px; mobile: tamanho de toque maior. */
const headerIconClass =
  "material-icons text-[11px] leading-none max-[959px]:text-xl";
const iconButtonClass = `inline-flex min-h-6 min-w-6 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius)] text-[var(--table-header-fg)] hover:bg-[var(--accent)] hover:text-[var(--accent-foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] disabled:cursor-not-allowed disabled:opacity-40 max-[959px]:min-h-11 max-[959px]:min-w-11 ${tableButtonMotion}`;
const headerRowClass =
  "flex min-h-6 items-start gap-px text-[var(--table-header-fg)] max-[959px]:min-h-11";

export function TableHeader<TData extends RowData>({
  header,
  table,
  columnLabel,
  canReorder = true,
  columnSizes,
  columnPresentation,
  onColumnPresentationChange,
  compact = false,
  showColumnOptions = true,
}: {
  header: Header<typeof tableFeatures, TData, unknown>;
  table: TableInstance<TData>;
  columnLabel: string;
  canReorder?: boolean;
  columnSizes: Record<string, number>;
  columnPresentation?: TableColumnPresentation;
  onColumnPresentationChange: (presentation: TableColumnPresentation) => void;
  compact?: boolean;
  showColumnOptions?: boolean;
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
  const displaySize = columnSizes[column.id] ?? column.getSize();
  const pinningStyles = getColumnPinningStyles(column, table, columnSizes);
  const style: CSSProperties = {
    ...pinningStyles,
    background: undefined,
    opacity: isDragging ? 0.75 : 1,
    transform: CSS.Translate.toString(transform),
    width: `calc(var(--header-${header.id}-size) * 1px)`,
    zIndex: isDragging ? 3 : pinningStyles.zIndex,
  };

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
          className={`relative border-b border-r border-[var(--border)] bg-[var(--table-header-bg)] px-1 py-0.5 text-left align-top text-xs font-semibold uppercase tracking-wide text-[var(--table-header-fg)] ${tableSortableMotion}`}
        >
          {header.isPlaceholder ? null : (
            <div className="min-w-0">
              <div className={headerRowClass}>
                {canReorder && (
                  <button
                    type="button"
                    {...attributes}
                    {...listeners}
                    aria-label={`Reordenar coluna ${columnLabel}`}
                    title="Arraste para reordenar"
                    className={`${iconButtonClass} hover:text-[var(--table-header-fg)] active:cursor-grabbing`}
                  >
                    <span className={headerIconClass} aria-hidden="true">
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
                    className={`group flex min-h-6 min-w-0 flex-1 cursor-pointer items-start gap-0.5 text-left normal-case hover:text-[var(--color-brand-strong)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] max-[959px]:min-h-11 ${tableButtonMotion}`}
                  >
                    <span className="min-w-0 break-words whitespace-normal leading-snug">
                      <table.FlexRender header={header} />
                    </span>
                    {column.getIsSorted() ? (
                      <span
                        className={`${headerIconClass} shrink-0 ${tableIconMotion} ${column.getIsSorted() === "desc" ? "rotate-180" : ""}`}
                        aria-hidden="true"
                      >
                        arrow_upward
                      </span>
                    ) : null}
                  </button>
                ) : (
                  <span className="flex min-h-6 min-w-0 flex-1 break-words whitespace-normal leading-snug normal-case max-[959px]:min-h-11">
                    <table.FlexRender header={header} />
                  </span>
                )}
                {showColumnOptions && !compact ? (
                  <button
                    type="button"
                    aria-label={`Opções da coluna ${columnLabel}`}
                    aria-haspopup="dialog"
                    aria-expanded={optionsOpen}
                    onClick={() => setOptionsOpen(true)}
                    className={iconButtonClass}
                  >
                    <span
                      className={`${headerIconClass} ${optionsOpen ? "rotate-45" : ""} ${tableIconMotion}`}
                      aria-hidden="true"
                    >
                      settings
                    </span>
                  </button>
                ) : null}
              </div>
            </div>
          )}
          {showColumnOptions && !compact ? (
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
          ) : null}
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