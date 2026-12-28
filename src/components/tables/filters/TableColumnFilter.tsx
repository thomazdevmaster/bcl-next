"use client";

import { useSelector } from "@tanstack/react-store";
import type { Column, RowData } from "@tanstack/react-table";

import {
  IconSelect,
  type IconSelectOption,
} from "@/components/shared/IconSelect";

import {
  normalizeTextColumnFilterValue,
  type TextColumnFilterMatch,
  tableFeatures,
} from "../core/table-features";
import { tableControlMotion } from "../core/tableMotion";
import { TableDebouncedInput } from "../inputs/TableDebouncedInput";
import { TableFilterPopover } from "./TableFilterPopover";
import { TableColumnTextMatchRadios } from "./TableColumnTextMatchRadios";
import {
  getSelectFilterOptionValues,
  selectedFilterStrings,
} from "./tableColumnSelectFilterValues";

export type TableColumnFilterLayout =
  | "stacked"
  | "inline"
  | "panel"
  | "header-icon";

export function TableColumnFilter<TData extends RowData>({
  column,
  columnLabel,
  resetKey,
  layout = "stacked",
}: {
  column: Column<typeof tableFeatures, TData, unknown>;
  columnLabel: string;
  resetKey?: number;
  layout?: TableColumnFilterLayout;
}) {
  const headerIcon = layout === "header-icon";
  const inline = layout === "inline" || headerIcon;
  const panel = layout === "panel";
  const compactPopover = headerIcon;
  // State changes rerender through these subscriptions. Data replacement
  // rerenders the parent header through useTable's render-phase options update.
  useSelector(column.table.store, (state) => state.columnFilters);
  useSelector(column.table.store, (state) => state.globalFilter);

  const variant = column.columnDef.meta?.filterVariant;
  const filterValue = column.getFilterValue();
  const isRange =
    variant === "range" || variant === "date" || variant === "datetime";
  const isTemporal = variant === "date" || variant === "datetime";
  const minMax = isRange ? column.getFacetedMinMaxValues() : undefined;
  const facetedValues = isRange ? undefined : column.getFacetedUniqueValues();
  const uniqueValues =
    !isRange && variant !== "select"
      ? facetedValues
        ? Array.from(facetedValues.keys()).sort().slice(0, 500)
        : []
      : [];
  const panelInputClass = `min-h-8 w-full touch-manipulation rounded-[var(--radius)] border border-[var(--border)] bg-[var(--input)] px-2 text-xs font-normal text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] min-[960px]:text-sm ${tableControlMotion}`;
  const panelFieldLabelClass = "text-xs font-medium text-[var(--muted)]";
  const panelSelectTriggerClass = `min-h-8 rounded-[var(--radius)] bg-[var(--input)] px-2 text-xs font-normal min-[960px]:text-sm ${tableControlMotion}`;
  const inputClass = panel
    ? panelInputClass
    : `mt-2 min-h-11 w-full touch-manipulation rounded-[var(--radius)] border border-[var(--border)] bg-[var(--input)] px-2 text-base font-normal text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] min-[960px]:text-sm ${tableControlMotion}`;
  const flatInputClass = panel
    ? panelInputClass
    : inputClass.replace("mt-2 ", "");

  if (isRange) {
    const range = filterValue as
      | [number | undefined, number | undefined]
      | undefined;
    const inputType =
      variant === "date"
        ? "date"
        : variant === "datetime"
          ? "datetime-local"
          : "number";
    const setBound = (bound: "min" | "max", rawValue: string | number) => {
      const parsed =
        rawValue === ""
          ? undefined
          : isTemporal
            ? parseTemporalFilterValue(String(rawValue), variant, bound)
            : Number(rawValue);
      column.setFilterValue(
        (old: [number | undefined, number | undefined] | undefined) =>
          bound === "min" ? [parsed, old?.[1]] : [old?.[0], parsed],
      );
    };
    const boundValue = (bound: "min" | "max") => {
      const value = bound === "min" ? range?.[0] : range?.[1];
      return isTemporal && value !== undefined
        ? formatTemporalFilterValue(value, variant)
        : (value ?? "");
    };
    const boundMin =
      minMax?.[0] === undefined || !isTemporal
        ? minMax?.[0]
        : formatTemporalFilterValue(minMax[0], variant);
    const boundMax =
      minMax?.[1] === undefined || !isTemporal
        ? minMax?.[1]
        : formatTemporalFilterValue(minMax[1], variant);
    const renderRangeBound = (
      bound: "min" | "max",
      visibleLabel: string,
      compact = false,
    ) => (
      <label
        htmlFor={`${column.id}-${bound}-filter`}
        className={
          compact
            ? `grid gap-0.5 ${panelFieldLabelClass}`
            : "grid gap-1 text-sm font-medium"
        }
      >
        {visibleLabel}
        <TableDebouncedInput
          id={`${column.id}-${bound}-filter`}
          aria-label={`${bound === "min" ? "Mínimo" : "Máximo"}: ${columnLabel}`}
          resetKey={resetKey}
          type={inputType}
          min={boundMin}
          max={boundMax}
          value={boundValue(bound)}
          onChange={(value) => setBound(bound, value)}
          placeholder={bound === "min" ? "Mín." : "Máx."}
          className={flatInputClass}
        />
      </label>
    );

    const rangeBody = panel ? (
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {renderRangeBound("min", isTemporal ? "De" : "Mín.", true)}
        {renderRangeBound("max", isTemporal ? "Até" : "Máx.", true)}
      </div>
    ) : (
      <div className="grid gap-3 p-2">
        <p className="px-1 text-sm text-[var(--muted)]">
          {isTemporal
            ? "Escolha uma data inicial, final ou ambas."
            : "Defina uma quantidade mínima, máxima ou ambas."}
        </p>
        {renderRangeBound(
          "min",
          isTemporal ? "A partir de" : "Quantidade mínima",
        )}
        {renderRangeBound("max", isTemporal ? "Até" : "Quantidade máxima")}
      </div>
    );

    if (panel) return rangeBody;

    return (
      <TableFilterPopover
        inline={inline}
        compact={compactPopover}
        label={`Filtros de ${columnLabel}`}
        triggerLabel={`Abrir filtros de ${columnLabel}`}
        icon={
          headerIcon
            ? "filter_list"
            : isTemporal
              ? variant === "date"
                ? "calendar_month"
                : "event"
              : "filter_alt"
        }
        active={range?.some((bound) => bound !== undefined) ?? false}
      >
        {rangeBody}
      </TableFilterPopover>
    );
  }

  if (variant === "select") {
    const selectedValues = selectedFilterStrings(filterValue);
    const optionValues = getSelectFilterOptionValues(column, selectedValues);
    const optionLabel = column.columnDef.meta?.filterSelectOptionLabel;
    const selectOptions: IconSelectOption<string>[] = optionValues.map(
      (value) => ({
        value,
        label: optionLabel?.(value) ?? (value || "(vazio)"),
        icon: "label",
      }),
    );
    const hasSelectedFilter = selectedValues.length > 0;

    const selectTriggerClass = panel
      ? panelSelectTriggerClass
      : `min-h-11 rounded-[var(--radius)] bg-[var(--input)] px-2 font-normal ${tableControlMotion}`;
    const clearButtonClass = panel
      ? "inline-flex min-h-8 min-w-8 shrink-0 items-center justify-center rounded-[var(--radius)] border border-[var(--border)] bg-[var(--input)] text-[var(--muted)] transition-colors hover:bg-[var(--card-secondary)] hover:text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
      : "inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-[var(--radius)] border border-[var(--border)] bg-[var(--input)] text-[var(--muted)] transition-colors hover:bg-[var(--card-secondary)] hover:text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]";

    const selectControl = (
      <div className={panel ? "flex items-center gap-1" : "contents"}>
        <IconSelect
          label={columnLabel}
          options={selectOptions}
          multiple
          allowEmptySelection
          value={selectedValues}
          onChange={(values) =>
            column.setFilterValue(values.length > 0 ? values : undefined)
          }
          selectedSummary={(selectedOptions) =>
            selectedOptions.length === 0
              ? "Selecione…"
              : `${selectedOptions.length} selecionado${selectedOptions.length === 1 ? "" : "s"}`
          }
          className={
            inline
              ? "relative w-full min-w-56"
              : panel
                ? "relative min-w-0 flex-1"
                : "relative min-w-0 flex-1"
          }
          triggerClassName={selectTriggerClass}
          expandMenuToContent
          fitTriggerToContent={!inline && !panel && hasSelectedFilter}
          wrapOptionLabels
        />
        {hasSelectedFilter ? (
          <button
            type="button"
            aria-label={`Limpar filtro ${columnLabel}`}
            onClick={() => column.setFilterValue(undefined)}
            className={clearButtonClass}
          >
            <span className="material-icons text-base" aria-hidden="true">
              close
            </span>
          </button>
        ) : null}
      </div>
    );

    if (inline) {
      return (
        <TableFilterPopover
          inline
          compact={compactPopover}
          label={`Filtros de ${columnLabel}`}
          triggerLabel={`Abrir filtros de ${columnLabel}`}
          icon="filter_list"
          active={hasSelectedFilter}
        >
          <div className="flex min-w-56 flex-col gap-2 p-2">{selectControl}</div>
        </TableFilterPopover>
      );
    }

    return (
      <div
        className={
          panel
            ? "flex min-w-0 flex-col gap-1"
            : `mt-2 flex items-center gap-1 ${hasSelectedFilter ? "w-max max-w-[calc(100vw-2rem)]" : "min-w-0"}`
        }
      >
        {selectControl}
      </div>
    );
  }

  const defaultTextMatch =
    column.columnDef.meta?.filterTextMatchDefault ?? "contains";
  const textFilterState = normalizeTextColumnFilterValue(
    filterValue,
    defaultTextMatch,
  );
  const setTextFilter = (text: string, match: TextColumnFilterMatch = textFilterState.match) => {
    const trimmed = text.trim();
    if (trimmed === "") {
      column.setFilterValue(undefined);
      return;
    }
    column.setFilterValue({ text, match });
  };

  const textControl = (
    <>
      <datalist id={`${column.id}-options`}>
        {uniqueValues.map((value) => (
          <option key={String(value)} value={String(value)} />
        ))}
      </datalist>
      <TableDebouncedInput
        aria-label={`Filtrar ${columnLabel}`}
        resetKey={resetKey}
        type="text"
        value={textFilterState.text}
        onChange={(value) => setTextFilter(String(value))}
        placeholder={`Buscar (${facetedValues?.size ?? 0})`}
        className={flatInputClass}
        list={`${column.id}-options`}
      />
    </>
  );

  const hasTextFilter = textFilterState.text.trim().length > 0;

  if (inline) {
    return (
      <TableFilterPopover
        inline
        compact={compactPopover}
        label={`Filtrar ${columnLabel}`}
        triggerLabel={`Abrir filtro de ${columnLabel}`}
        icon={headerIcon ? "filter_list" : "search"}
        active={hasTextFilter}
      >
        <div className="min-w-56 p-2">{textControl}</div>
      </TableFilterPopover>
    );
  }

  if (panel) {
    return (
      <div className="flex flex-col gap-1.5">
        <TableColumnTextMatchRadios
          columnId={column.id}
          columnLabel={columnLabel}
          value={textFilterState.match}
          onChange={(match) => setTextFilter(textFilterState.text, match)}
          compact
        />
        <datalist id={`${column.id}-options`}>
          {uniqueValues.map((value) => (
            <option key={String(value)} value={String(value)} />
          ))}
        </datalist>
        <TableDebouncedInput
          aria-label={`Filtrar ${columnLabel}`}
          resetKey={resetKey}
          type="text"
          value={textFilterState.text}
          onChange={(value) => setTextFilter(String(value))}
          placeholder={`Buscar (${facetedValues?.size ?? 0})`}
          className={flatInputClass}
          list={`${column.id}-options`}
        />
      </div>
    );
  }

  return (
    <>
      <datalist id={`${column.id}-options`}>
        {uniqueValues.map((value) => (
          <option key={String(value)} value={String(value)} />
        ))}
      </datalist>
      <TableDebouncedInput
        aria-label={`Filtrar ${columnLabel}`}
        resetKey={resetKey}
        type="text"
        value={textFilterState.text}
        onChange={(value) => setTextFilter(String(value))}
        placeholder={`Buscar (${facetedValues?.size ?? 0})`}
        className={inputClass}
        list={`${column.id}-options`}
      />
    </>
  );
}

export function parseTemporalFilterValue(
  value: string,
  variant: "date" | "datetime",
  bound: "min" | "max",
): number {
  const date =
    variant === "date"
      ? (() => {
          const [year, month, day] = value.split("-").map(Number);
          return new Date(year, month - 1, day);
        })()
      : new Date(value);
  if (bound === "max") {
    if (variant === "date") date.setHours(23, 59, 59, 999);
    else date.setSeconds(59, 999);
  }
  return date.getTime();
}

function formatTemporalFilterValue(
  value: number,
  variant: "date" | "datetime",
): string {
  const date = new Date(value);
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  if (variant === "date") return `${year}-${month}-${day}`;
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}