import type { Column, RowData } from "@tanstack/react-table";

import type { tableFeatures } from "../core/table-features";

/** Quebra valor de célula em itens selecionáveis (ex.: perfis em array). */
export function normalizeFilterSelectCellTokens(cellValue: unknown): string[] {
  if (Array.isArray(cellValue)) {
    return cellValue
      .map((item) => String(item ?? "").trim())
      .filter((item) => item.length > 0);
  }
  if (typeof cellValue === "string") {
    const trimmed = cellValue.trim();
    if (!trimmed) return [];
    if (trimmed.includes(",")) {
      return trimmed
        .split(",")
        .map((part) => part.trim())
        .filter((part) => part.length > 0);
    }
    return [trimmed];
  }
  if (cellValue == null) return [];
  return [String(cellValue)];
}

export function selectedFilterStrings(filterValue: unknown): string[] {
  if (Array.isArray(filterValue)) {
    return filterValue.filter((value): value is string => typeof value === "string");
  }
  if (typeof filterValue === "string" && filterValue !== "") {
    return [filterValue];
  }
  return [];
}

export function matchesAnySelectedInCellTokens(
  cellValue: unknown,
  filterValue: unknown,
): boolean {
  const selected = selectedFilterStrings(filterValue);
  if (selected.length === 0) return true;
  const tokens = new Set(normalizeFilterSelectCellTokens(cellValue));
  return selected.some((value) => tokens.has(value));
}

export function getSelectFilterOptionValues<TData extends RowData>(
  column: Column<typeof tableFeatures, TData, unknown>,
  selectedValues: string[],
): string[] {
  const facet = column.columnDef.meta?.filterSelectFacet;
  const fixedOptions = column.columnDef.meta?.filterSelectOptions;
  let uniqueValues: string[];

  if (fixedOptions?.length) {
    uniqueValues = [...fixedOptions];
  } else if (facet === "arrayElements") {
    const values = new Set<string>();
    for (const row of column.getFacetedRowModel().rows) {
      for (const token of normalizeFilterSelectCellTokens(
        row.getValue(column.id),
      )) {
        values.add(token);
      }
    }
    uniqueValues = Array.from(values).sort((a, b) =>
      a.localeCompare(b, "pt-BR", { sensitivity: "base" }),
    );
  } else {
    const facetedValues = column.getFacetedUniqueValues();
    uniqueValues = Array.from(facetedValues.keys())
      .sort()
      .slice(0, 500)
      .map(String);
  }

  return Array.from(new Set([...uniqueValues, ...selectedValues]));
}