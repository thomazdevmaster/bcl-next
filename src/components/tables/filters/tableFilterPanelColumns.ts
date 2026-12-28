import type { Column, RowData } from "@tanstack/react-table";

import type { TableColumnPresentation } from "../core/tableColumnPresentation";
import { mergeColumnPresentation } from "../core/tableColumnPresentation";
import type { tableFeatures } from "../core/table-features";

export function columnShowsInFilterPanel<TData extends RowData>(
  column: Column<typeof tableFeatures, TData, unknown>,
  columnPresentations: Record<string, TableColumnPresentation>,
): boolean {
  if (!column.getCanFilter() || !column.getIsVisible()) return false;
  const meta = column.columnDef.meta;
  const presentation = mergeColumnPresentation(
    columnPresentations[column.id],
    {
      defaultCellTextLayout: meta?.defaultCellTextLayout,
      filterInPanelDefault: meta?.filterInPanelDefault,
    },
  );
  return presentation.filterInPanel;
}

export function filterVariantLabel(
  variant: NonNullable<
    NonNullable<
      Column<typeof tableFeatures, RowData, unknown>["columnDef"]["meta"]
    >["filterVariant"]
  > | undefined,
): string {
  switch (variant) {
    case "select":
      return "Lista de valores";
    case "range":
      return "Intervalo numérico";
    case "date":
      return "Intervalo de datas";
    case "datetime":
      return "Intervalo de data e hora";
    case "text":
    default:
      return "Texto";
  }
}