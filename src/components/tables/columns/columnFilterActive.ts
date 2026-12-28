import type { Column, RowData } from "@tanstack/react-table";

import type { tableFeatures } from "../core/table-features";
import { normalizeTextColumnFilterValue } from "../core/table-features";

export function isColumnFilterActive<TData extends RowData>(
  column: Column<typeof tableFeatures, TData, unknown>,
): boolean {
  const filterValue = column.getFilterValue();
  if (filterValue == null || filterValue === "") return false;
  const variant = column.columnDef.meta?.filterVariant;
  if (variant === "text" || variant === undefined) {
    if (typeof filterValue === "object" && filterValue !== null && !Array.isArray(filterValue)) {
      const normalized = normalizeTextColumnFilterValue(filterValue);
      return normalized.text.trim().length > 0;
    }
  }
  if (Array.isArray(filterValue)) {
    if (filterValue.length === 0) return false;
    const isRange =
      variant === "range" || variant === "date" || variant === "datetime";
    if (isRange) {
      return filterValue.some(
        (bound) => bound !== undefined && bound !== null && bound !== "",
      );
    }
    return filterValue.length > 0;
  }
  return true;
}