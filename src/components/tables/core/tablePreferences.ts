import type { TableColumnPresentation } from "./tableColumnPresentation";
import type { TableState } from "./table-features";

export const TABLE_PREFERENCES_VERSION = 1;

export interface PersistedTablePreferences {
  version: typeof TABLE_PREFERENCES_VERSION;
  columnPresentations: Record<string, TableColumnPresentation>;
  columnOrder: string[];
  columnPinning: TableState["columnPinning"];
  columnSizing: TableState["columnSizing"];
  columnVisibility: TableState["columnVisibility"];
  sorting?: TableState["sorting"];
  columnFilters?: TableState["columnFilters"];
  globalFilter?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isCellTextLayout(value: unknown): boolean {
  return value === "truncate" || value === "wrap";
}

function isColumnPresentation(
  value: unknown,
): value is TableColumnPresentation {
  if (!isRecord(value)) return false;
  const cellLayout = value.cellTextLayout;
  const filterPanel = value.filterInPanel;
  return (
    isHorizontalAlignment(value.alignment) &&
    isVerticalAlignment(value.verticalAlignment) &&
    isTextTransform(value.textTransform) &&
    hasTextStyleFlags(value) &&
    hasValidColors(value) &&
    (cellLayout === undefined || isCellTextLayout(cellLayout)) &&
    (filterPanel === undefined || typeof filterPanel === "boolean")
  );
}

function isHorizontalAlignment(value: unknown): boolean {
  return value === "left" || value === "center" || value === "right";
}

function isVerticalAlignment(value: unknown): boolean {
  return value === "top" || value === "middle" || value === "bottom";
}

function isTextTransform(value: unknown): boolean {
  return value === "none" || value === "uppercase" || value === "lowercase";
}

function hasTextStyleFlags(value: Record<string, unknown>): boolean {
  return (
    typeof value.bold === "boolean" &&
    typeof value.italic === "boolean" &&
    typeof value.underline === "boolean" &&
    typeof value.strikethrough === "boolean"
  );
}

function hasValidColors(value: Record<string, unknown>): boolean {
  return isNullableString(value.textColor) && isNullableString(value.cellColor);
}

function isNullableString(value: unknown): boolean {
  return typeof value === "string" || value === null;
}

function isColumnPresentationMap(
  value: unknown,
): value is Record<string, TableColumnPresentation> {
  return isRecord(value) && Object.values(value).every(isColumnPresentation);
}

function isColumnPinning(
  value: unknown,
): value is TableState["columnPinning"] {
  return (
    isRecord(value) &&
    isStringArray(value.start) &&
    isStringArray(value.end)
  );
}

function isColumnSizing(value: unknown): value is TableState["columnSizing"] {
  return (
    isRecord(value) &&
    Object.values(value).every(
      (size) => typeof size === "number" && Number.isFinite(size),
    )
  );
}

function isColumnVisibility(
  value: unknown,
): value is TableState["columnVisibility"] {
  return (
    isRecord(value) &&
    Object.values(value).every((visible) => typeof visible === "boolean")
  );
}

function isSorting(value: unknown): value is TableState["sorting"] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        isRecord(item) &&
        typeof item.id === "string" &&
        typeof item.desc === "boolean",
    )
  );
}

function isColumnFilters(
  value: unknown,
): value is TableState["columnFilters"] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) => isRecord(item) && typeof item.id === "string" && "value" in item,
    )
  );
}

export function parseTablePreferences(
  value: unknown,
): PersistedTablePreferences | null {
  if (!isRecord(value) || value.version !== TABLE_PREFERENCES_VERSION)
    return null;
  if (!isStringArray(value.columnOrder)) return null;
  if (!isColumnPresentationMap(value.columnPresentations)) return null;
  if (!isColumnPinning(value.columnPinning)) return null;
  if (!isColumnSizing(value.columnSizing)) return null;
  if (!isColumnVisibility(value.columnVisibility)) return null;

  const sorting =
    value.sorting === undefined
      ? undefined
      : isSorting(value.sorting)
        ? value.sorting
        : null;
  if (sorting === null) return null;

  const columnFilters =
    value.columnFilters === undefined
      ? undefined
      : isColumnFilters(value.columnFilters)
        ? value.columnFilters
        : null;
  if (columnFilters === null) return null;

  const globalFilter =
    value.globalFilter === undefined
      ? undefined
      : typeof value.globalFilter === "string"
        ? value.globalFilter
        : null;
  if (globalFilter === null) return null;

  return {
    version: TABLE_PREFERENCES_VERSION,
    columnPresentations: value.columnPresentations,
    columnOrder: value.columnOrder,
    columnPinning: value.columnPinning,
    columnSizing: value.columnSizing,
    columnVisibility: value.columnVisibility,
    ...(sorting !== undefined ? { sorting } : {}),
    ...(columnFilters !== undefined ? { columnFilters } : {}),
    ...(globalFilter !== undefined ? { globalFilter } : {}),
  };
}

export function serializeTablePreferences(
  state: TableState,
  columnPresentations: Record<string, TableColumnPresentation>,
  options?: { persistQueryState?: boolean },
): string {
  const preferences: PersistedTablePreferences = {
    version: TABLE_PREFERENCES_VERSION,
    columnPresentations,
    columnOrder: state.columnOrder,
    columnPinning: state.columnPinning,
    columnSizing: state.columnSizing,
    columnVisibility: state.columnVisibility,
  };

  if (options?.persistQueryState) {
    preferences.sorting = state.sorting;
    preferences.columnFilters = state.columnFilters;
    preferences.globalFilter = String(state.globalFilter ?? "");
  }

  return JSON.stringify(preferences);
}

export function filterPersistedQueryState(
  preferences: PersistedTablePreferences,
  knownColumnIds: Set<string>,
): Pick<PersistedTablePreferences, "sorting" | "columnFilters" | "globalFilter"> {
  return {
    sorting: preferences.sorting?.filter((entry) =>
      knownColumnIds.has(entry.id),
    ),
    columnFilters: preferences.columnFilters?.filter((entry) =>
      knownColumnIds.has(entry.id),
    ),
    globalFilter: preferences.globalFilter,
  };
}

export function tableHasActiveQueryState(
  state: Pick<TableState, "sorting" | "columnFilters" | "globalFilter">,
): boolean {
  if (state.sorting.length > 0) return true;
  if (state.columnFilters.length > 0) return true;
  return String(state.globalFilter ?? "").trim().length > 0;
}

export function tableHasActiveFilterState(
  state: Pick<TableState, "columnFilters" | "globalFilter">,
): boolean {
  if (state.columnFilters.length > 0) return true;
  return String(state.globalFilter ?? "").trim().length > 0;
}