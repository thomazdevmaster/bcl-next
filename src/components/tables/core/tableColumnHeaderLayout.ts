import type { TableColumnDef } from "./table-features";
import type { RowData } from "@tanstack/react-table";

/** Abaixo desta largura exibida, cabeçalho entra em modo compacto (filtro em popover, label truncada). */
export const TABLE_COLUMN_COMPACT_BELOW_PX = 200;

/** Coluna sem filtro embutido no cabeçalho. */
export const TABLE_COLUMN_MIN_SIZE_DEFAULT = 132;

export function isCompactTableColumnHeader(displayWidthPx: number): boolean {
  return displayWidthPx > 0 && displayWidthPx < TABLE_COLUMN_COMPACT_BELOW_PX;
}

export function minSizeForColumnDef<TData extends RowData>(
  _columnDef: TableColumnDef<TData>,
): number {
  return TABLE_COLUMN_MIN_SIZE_DEFAULT;
}

export function withTableColumnMinSize<TData extends RowData>(
  columnDef: TableColumnDef<TData>,
): TableColumnDef<TData> {
  const floor = minSizeForColumnDef(columnDef);
  const current = columnDef.minSize;
  if (current === undefined) {
    return { ...columnDef, minSize: floor };
  }
  return { ...columnDef, minSize: Math.max(current, floor) };
}