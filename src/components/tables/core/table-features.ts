import { compareItems, rankItem } from "@tanstack/match-sorter-utils";
import type { RankingInfo } from "@tanstack/match-sorter-utils";
import {
  aggregationFns,
  createExpandedRowModel,
  createFacetedMinMaxValues,
  createFacetedRowModel,
  createFacetedUniqueValues,
  createFilteredRowModel,
  createGroupedRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  tableFeatures as defineTableFeatures,
  filterFns,
  metaHelper,
  sortFns,
  stockFeatures,
} from "@tanstack/react-table";
import type {
  Column,
  ColumnDef,
  FilterFn,
  RowData,
  SortFn,
  TableFeatures,
  TableState as TanStackTableState,
} from "@tanstack/react-table";

import { matchesAnySelectedInCellTokens } from "../filters/tableColumnSelectFilterValues";

export type TextColumnFilterMatch = "contains" | "exact";

export interface TextColumnFilterValue {
  text: string;
  match: TextColumnFilterMatch;
}

interface ColumnMeta {
  filterVariant?: "text" | "range" | "date" | "datetime" | "select";
  /** Opções do multiselect por item do array da célula (ex.: cada perfil). */
  filterSelectFacet?: "arrayElements";
  /** Lista fechada de valores do select (ex.: todos os status do domínio). */
  filterSelectOptions?: readonly string[];
  filterSelectOptionLabel?: (value: string) => string;
  filterInPanelDefault?: boolean;
  defaultCellTextLayout?: "truncate" | "wrap";
  filterTextMatchDefault?: TextColumnFilterMatch;
  /** Texto exibido na impressão e no CSV; deve coincidir com a célula na tela. */
  exportValue?: (row: Record<string, unknown>) => string;
}

export function normalizeTextColumnFilterValue(
  value: unknown,
  defaultMatch: TextColumnFilterMatch = "contains",
): TextColumnFilterValue {
  if (value == null || value === "") {
    return { text: "", match: defaultMatch };
  }
  if (typeof value === "string") {
    return { text: value, match: defaultMatch };
  }
  if (typeof value === "object" && value !== null && "text" in value) {
    const record = value as { text?: unknown; match?: unknown };
    const text = typeof record.text === "string" ? record.text : "";
    const match =
      record.match === "exact" || record.match === "contains"
        ? record.match
        : defaultMatch;
    return { text, match };
  }
  return { text: String(value), match: defaultMatch };
}

export function textColumnFilterMatches(
  cellValue: unknown,
  filterValue: unknown,
  defaultMatch: TextColumnFilterMatch = "contains",
): boolean {
  const { text, match } = normalizeTextColumnFilterValue(
    filterValue,
    defaultMatch,
  );
  if (text.trim() === "") return true;
  const haystack = String(cellValue ?? "");
  if (match === "exact") {
    return haystack.localeCompare(text, "pt-BR", { sensitivity: "base" }) === 0;
  }
  return haystack.toLocaleLowerCase("pt-BR").includes(text.toLocaleLowerCase("pt-BR"));
}

interface FuzzyFilterMeta {
  itemRank?: RankingInfo;
}

type FuzzyFeatures = TableFeatures & { filterMeta: FuzzyFilterMeta };

export function matchesAnySelectedString(
  cellValue: unknown,
  filterValue: unknown,
): boolean {
  const selectedValues = Array.isArray(filterValue)
    ? filterValue.filter((value): value is string => typeof value === "string")
    : typeof filterValue === "string" && filterValue !== ""
      ? [filterValue]
      : [];
  if (selectedValues.length === 0) return true;
  return selectedValues.includes(String(cellValue ?? ""));
}

const fuzzyFilter: FilterFn<FuzzyFeatures, RowData> = (
  row,
  columnId,
  value,
  addMeta,
) => {
  const itemRank = rankItem(
    row.getValue<unknown>(columnId),
    String(value ?? ""),
  );
  addMeta?.({ itemRank });
  return itemRank.passed;
};

const includesAnyStringFilter: FilterFn<FuzzyFeatures, RowData> = (
  row,
  columnId,
  filterValue,
) => matchesAnySelectedString(row.getValue<unknown>(columnId), filterValue);

const textColumnFilter: FilterFn<FuzzyFeatures, RowData> = (
  row,
  columnId,
  filterValue,
) =>
  textColumnFilterMatches(row.getValue<unknown>(columnId), filterValue, "contains");

const includesAnyStringInCellFilter: FilterFn<FuzzyFeatures, RowData> = (
  row,
  columnId,
  filterValue,
) =>
  matchesAnySelectedInCellTokens(
    row.getValue<unknown>(columnId),
    filterValue,
  );

const fuzzySort: SortFn<FuzzyFeatures, RowData> = (rowA, rowB, columnId) => {
  const rankA = rowA.columnFiltersMeta[columnId]?.itemRank;
  const rankB = rowB.columnFiltersMeta[columnId]?.itemRank;
  return rankA && rankB
    ? compareItems(rankA, rankB) || sortFns.alphanumeric(rowA, rowB, columnId)
    : sortFns.alphanumeric(rowA, rowB, columnId);
};

const ptBrSort: SortFn<FuzzyFeatures, RowData> = (rowA, rowB, columnId) => {
  const valueA = rowA.getValue<unknown>(columnId);
  const valueB = rowB.getValue<unknown>(columnId);
  if (typeof valueA === "string" && typeof valueB === "string") {
    return valueA.localeCompare(valueB, "pt-BR", {
      numeric: true,
      sensitivity: "base",
    });
  }
  return sortFns.alphanumeric(rowA, rowB, columnId);
};

export const tableFeatures = defineTableFeatures({
  ...stockFeatures,
  columnMeta: metaHelper<ColumnMeta>(),
  filterMeta: metaHelper<FuzzyFilterMeta>(),
  filteredRowModel: createFilteredRowModel(),
  facetedRowModel: createFacetedRowModel(),
  facetedMinMaxValues: createFacetedMinMaxValues(),
  facetedUniqueValues: createFacetedUniqueValues(),
  groupedRowModel: createGroupedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortedRowModel: createSortedRowModel(),
  expandedRowModel: createExpandedRowModel(),
  filterFns: {
    ...filterFns,
    fuzzy: fuzzyFilter,
    includesAnyString: includesAnyStringFilter,
    includesAnyStringInCell: includesAnyStringInCellFilter,
    textColumn: textColumnFilter,
  },
  sortFns: { ...sortFns, fuzzy: fuzzySort, ptBR: ptBrSort },
  aggregationFns,
});

export type TableState = Omit<
  TanStackTableState<typeof tableFeatures>,
  "cellSelection"
>;
export type TableColumn<TData extends RowData> = Column<
  typeof tableFeatures,
  TData
>;
export type TableColumnDef<TData extends RowData> = ColumnDef<
  typeof tableFeatures,
  TData
>;
