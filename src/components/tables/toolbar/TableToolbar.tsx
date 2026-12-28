"use client";

import type { ChangeEventHandler, ReactNode } from "react";
import { MusicLoader } from "@/components/MusicLoader";
import { TableCheckbox } from "./TableCheckbox";
import { TableDebouncedInput } from "../inputs/TableDebouncedInput";
import { TableActionButton } from "./TableActionButton";
import { TableFiltersPanelToggleButton } from "../filters/TableFiltersPanel";
import { tableButtonMotion, tableIconMotion } from "../core/tableMotion";

export interface TableColumnVisibilityOption {
  id: string;
  label: string;
  checked: boolean;
  disabled: boolean;
  onChange: ChangeEventHandler<HTMLInputElement>;
}

export interface TableToolbarLabels {
  section: string;
  search: string;
  searchPlaceholder: string;
  refresh: string;
  refreshing: string;
  reset: string;
  clearFilters: string;
  columns: string;
}

interface TableToolbarProps {
  searchValue: string;
  onSearchChange: (value: string | number) => void;
  onRefresh: () => void;
  isLoading: boolean;
  onReset: () => void;
  onClearFilters?: () => void;
  hasActiveFilters?: boolean;
  selectedRowCount: number;
  totalRowCount: number;
  selectedCellCount: ReactNode;
  onClearRows: () => void;
  onSelectAllRows: () => void;
  onClearCells: () => void;
  onSelectAllCells: () => void;
  allColumnsVisible: boolean;
  onToggleAllColumns: ChangeEventHandler<HTMLInputElement>;
  columns: TableColumnVisibilityOption[];
  labels?: Partial<TableToolbarLabels>;
  searchLabel?: string;
  resetKey?: number;
  globalFilterEnabled?: boolean;
  rowSelectionEnabled?: boolean;
  cellSelectionEnabled?: boolean;
  columnVisibilityEnabled?: boolean;
  mobilePrimaryAction?: ReactNode;
  exportEnabled?: boolean;
  onExportCsv?: () => void;
  onPrint?: () => void;
  /** Painel de filtros (layout mobile empilhado). */
  filtersPanel?: ReactNode;
  filtersToggle?: {
    expanded: boolean;
    onToggle: () => void;
    activeCount: number;
    enabled: boolean;
  };
  filtersPanelContent?: ReactNode;
  fullscreen?: {
    isFullscreen: boolean;
    onToggle: () => void;
  };
}

const exportButtonClass = `inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius)] border border-[var(--info)] px-3 text-sm font-medium text-[var(--info)] hover:bg-[var(--info)] hover:text-[var(--info-foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] ${tableButtonMotion}`;

function ColumnVisibilityMenu({
  labels,
  allColumnsVisible,
  onToggleAllColumns,
  columns,
}: Pick<
  TableToolbarProps,
  "labels" | "allColumnsVisible" | "onToggleAllColumns" | "columns"
>) {
  return (
    <details className="group relative text-sm">
      <summary
        className={`group flex min-h-11 cursor-pointer list-none items-center gap-1 rounded-[var(--radius)] border border-[var(--info)] px-3 font-medium text-[var(--info)] hover:bg-[var(--info)] hover:text-[var(--info-foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] ${tableButtonMotion}`}
      >
        {labels?.columns ?? "Visibilidade das colunas"}
        <span
          className={`material-icons text-base group-open:rotate-180 motion-reduce:group-open:rotate-0 ${tableIconMotion}`}
          aria-hidden="true"
        >
          expand_more
        </span>
      </summary>
      <div className="absolute right-0 top-full z-30 mt-1 max-h-64 min-w-56 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--card)] p-3 text-[var(--foreground)] shadow-[var(--shadow-soft)]">
        <label className="flex min-h-11 items-center gap-2 border-b border-[var(--border)] pb-2">
          <TableCheckbox checked={allColumnsVisible} onChange={onToggleAllColumns} />
          Todas
        </label>
        {columns.map((column) => (
          <label key={column.id} className="flex min-h-11 items-center gap-2">
            <TableCheckbox
              checked={column.checked}
              disabled={column.disabled}
              onChange={column.onChange}
            />
            {column.label}
          </label>
        ))}
      </div>
    </details>
  );
}

export function TableToolbar({
  searchValue,
  onSearchChange,
  onRefresh,
  isLoading,
  onReset,
  onClearFilters,
  hasActiveFilters = false,
  selectedRowCount,
  totalRowCount,
  selectedCellCount,
  onClearRows,
  onSelectAllRows,
  onClearCells,
  onSelectAllCells,
  allColumnsVisible,
  onToggleAllColumns,
  columns,
  labels,
  searchLabel = "Buscar em todas as colunas",
  resetKey,
  globalFilterEnabled = true,
  rowSelectionEnabled = true,
  cellSelectionEnabled = false,
  columnVisibilityEnabled = true,
  mobilePrimaryAction,
  exportEnabled = true,
  onExportCsv,
  onPrint,
  filtersPanel,
  filtersToggle,
  filtersPanelContent,
  fullscreen,
}: TableToolbarProps) {
  const showFiltersToggle = Boolean(filtersToggle?.enabled);

  return (
    <section
      aria-label={labels?.section ?? "Controles da tabela"}
      className="flex flex-col rounded-xl border border-[var(--border)] bg-[var(--card-secondary)] px-3 sm:px-4 min-[960px]:rounded-none min-[960px]:border-0 min-[960px]:border-b min-[960px]:bg-transparent min-[960px]:px-0"
    >
      {/* Mobile */}
      <div className="flex flex-col gap-2 py-3 min-[960px]:hidden">
        <div className="flex flex-col gap-2 min-[960px]:flex-row">
          {globalFilterEnabled && (
            <TableDebouncedInput
              value={searchValue}
              onChange={onSearchChange}
              resetKey={resetKey}
              className="min-h-11 w-full touch-manipulation rounded-[var(--radius)] border border-[var(--border)] bg-[var(--input)] px-3 text-base text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
              placeholder={labels?.searchPlaceholder ?? searchLabel}
              aria-label={labels?.search ?? searchLabel}
            />
          )}
          {mobilePrimaryAction ? <div>{mobilePrimaryAction}</div> : null}
          {onClearFilters ? (
            <TableActionButton onClick={onClearFilters} disabled={!hasActiveFilters}>
              {labels?.clearFilters ?? "Limpar filtros"}
            </TableActionButton>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <TableActionButton onClick={onRefresh} disabled={isLoading}>
            {isLoading ? (
              <MusicLoader compact label={labels?.refreshing ?? "Carregando…"} />
            ) : (
              (labels?.refresh ?? "Atualizar dados")
            )}
          </TableActionButton>
          <TableActionButton onClick={onReset}>
            {labels?.reset ?? "Redefinir tabela"}
          </TableActionButton>
        </div>
        {filtersPanel}
        <div className="flex flex-col gap-2 border-t border-[var(--border)] pt-2">
          {(rowSelectionEnabled || cellSelectionEnabled) && (
            <div className="flex flex-wrap items-center gap-2 text-sm text-[var(--muted)]">
              {rowSelectionEnabled && (
                <>
                  <span>
                    {selectedRowCount.toLocaleString("pt-BR")} de{" "}
                    {totalRowCount.toLocaleString("pt-BR")} linhas selecionadas
                  </span>
                  <TableActionButton onClick={onClearRows} disabled={selectedRowCount === 0}>
                    Limpar seleção
                  </TableActionButton>
                  <TableActionButton onClick={onSelectAllRows}>Selecionar todas as linhas</TableActionButton>
                </>
              )}
              {cellSelectionEnabled && (
                <>
                  {selectedCellCount}
                  <TableActionButton onClick={onClearCells}>Limpar células</TableActionButton>
                  <TableActionButton onClick={onSelectAllCells}>Selecionar todas as células</TableActionButton>
                </>
              )}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2">
            {exportEnabled && onExportCsv ? (
              <button type="button" onClick={onExportCsv} className={exportButtonClass}>
                <span className="material-icons text-base" aria-hidden="true">
                  download
                </span>
                CSV
              </button>
            ) : null}
            {exportEnabled && onPrint ? (
              <button
                type="button"
                onClick={onPrint}
                aria-label="Imprimir relatório"
                className={exportButtonClass}
              >
                <span className="material-icons text-base" aria-hidden="true">
                  print
                </span>
                Imprimir
              </button>
            ) : null}
            {columnVisibilityEnabled ? (
              <ColumnVisibilityMenu
                labels={labels}
                allColumnsVisible={allColumnsVisible}
                onToggleAllColumns={onToggleAllColumns}
                columns={columns}
              />
            ) : null}
          </div>
        </div>
      </div>

      {/* Desktop */}
      <div className="hidden min-w-0 flex-col min-[960px]:flex">
        <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border)] py-3">
          <TableActionButton onClick={onRefresh} disabled={isLoading}>
            {isLoading ? (
              <MusicLoader compact label={labels?.refreshing ?? "Carregando…"} />
            ) : (
              (labels?.refresh ?? "Atualizar dados")
            )}
          </TableActionButton>
          <TableActionButton onClick={onReset}>
            {labels?.reset ?? "Redefinir tabela"}
          </TableActionButton>
          {fullscreen ? (
            <button
              type="button"
              onClick={fullscreen.onToggle}
              className={exportButtonClass}
              aria-label={
                fullscreen.isFullscreen ? "Sair da tela cheia" : "Visualizar em tela cheia"
              }
            >
              <span className="material-icons text-base" aria-hidden="true">
                {fullscreen.isFullscreen ? "fullscreen_exit" : "fullscreen"}
              </span>
              {fullscreen.isFullscreen ? "Sair da tela cheia" : "Visualizar em tela cheia"}
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border)] py-3">
          {rowSelectionEnabled ? (
            <>
              <TableActionButton onClick={onClearRows} disabled={selectedRowCount === 0}>
                Limpar seleção
              </TableActionButton>
              <TableActionButton onClick={onSelectAllRows}>Selecionar todos</TableActionButton>
            </>
          ) : null}
          {cellSelectionEnabled ? (
            <>
              {selectedCellCount}
              <TableActionButton onClick={onClearCells}>Limpar células</TableActionButton>
              <TableActionButton onClick={onSelectAllCells}>Selecionar todas as células</TableActionButton>
            </>
          ) : null}
          <div className="ml-auto flex flex-wrap items-center gap-2">
            {exportEnabled && onExportCsv ? (
              <button type="button" onClick={onExportCsv} className={exportButtonClass}>
                <span className="material-icons text-base" aria-hidden="true">
                  download
                </span>
                CSV
              </button>
            ) : null}
            {exportEnabled && onPrint ? (
              <button
                type="button"
                onClick={onPrint}
                aria-label="Imprimir relatório"
                className={exportButtonClass}
              >
                <span className="material-icons text-base" aria-hidden="true">
                  print
                </span>
                Imprimir
              </button>
            ) : null}
            {columnVisibilityEnabled ? (
              <ColumnVisibilityMenu
                labels={labels}
                allColumnsVisible={allColumnsVisible}
                onToggleAllColumns={onToggleAllColumns}
                columns={columns}
              />
            ) : null}
          </div>
        </div>

        <div className="flex flex-col gap-3 py-3">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            {globalFilterEnabled ? (
              <TableDebouncedInput
                value={searchValue}
                onChange={onSearchChange}
                resetKey={resetKey}
                className="min-h-11 min-w-[12rem] flex-1 touch-manipulation rounded-[var(--radius)] border border-[var(--border)] bg-[var(--input)] px-3 text-sm text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
                placeholder={labels?.searchPlaceholder ?? searchLabel}
                aria-label={labels?.search ?? searchLabel}
              />
            ) : null}
            {onClearFilters ? (
              <TableActionButton onClick={onClearFilters} disabled={!hasActiveFilters}>
                {labels?.clearFilters ?? "Limpar filtros"}
              </TableActionButton>
            ) : null}
            {showFiltersToggle && filtersToggle ? (
              <TableFiltersPanelToggleButton
                expanded={filtersToggle.expanded}
                onToggle={filtersToggle.onToggle}
                activeCount={filtersToggle.activeCount}
              />
            ) : null}
            {mobilePrimaryAction ? (
              <div className="ml-auto shrink-0">{mobilePrimaryAction}</div>
            ) : null}
          </div>
          {showFiltersToggle && filtersToggle?.expanded ? filtersPanelContent : null}
        </div>
      </div>
    </section>
  );
}