import type { ReactTable, Row, RowData } from "@tanstack/react-table";

import {
  isInternalTableColumnId,
} from "../core/tableInternalColumns";
import { tableFeatures } from "../core/table-features";
import type { TableState } from "../core/table-features";

type TableInstance<TData extends RowData> = ReactTable<
  typeof tableFeatures,
  TData,
  TableState
>;

export interface TableExportColumnOption {
  id: string;
  label: string;
}

export function listExportableColumns<TData extends RowData>(
  table: TableInstance<TData>,
): TableExportColumnOption[] {
  return table
    .getAllLeafColumns()
    .filter((column) => !isInternalTableColumnId(column.id))
    .map((column) => ({
      id: column.id,
      label: columnLabel(column),
    }));
}

export function defaultExportColumnIds<TData extends RowData>(
  table: TableInstance<TData>,
): string[] {
  return table
    .getVisibleLeafColumns()
    .filter((column) => !isInternalTableColumnId(column.id))
    .map((column) => column.id);
}

/** Linhas filtradas e ordenadas, em todas as páginas (como a tabela, sem paginação). */
export function getExportRows<TData extends RowData>(
  table: TableInstance<TData>,
): Row<typeof tableFeatures, TData>[] {
  const rowModel = resolvePrePaginatedRowModel(table);
  return rowModel.flatRows.filter((row) => row.subRows.length === 0);
}

function resolvePrePaginatedRowModel<TData extends RowData>(
  table: TableInstance<TData>,
): { flatRows: Row<typeof tableFeatures, TData>[] } {
  if (typeof table.getPrePaginatedRowModel === "function") {
    return table.getPrePaginatedRowModel();
  }
  if (typeof table.getSortedRowModel === "function") {
    return table.getSortedRowModel();
  }
  return table.getFilteredRowModel();
}

export function resolveExportCellText<TData extends RowData>(
  row: Row<typeof tableFeatures, TData>,
  columnId: string,
): string {
  const column = row.table.getColumn(columnId);
  if (!column) return "";

  const exportValue = column.columnDef.meta?.exportValue;
  if (exportValue) {
    return exportValue(row.original as Record<string, unknown>);
  }

  const cellDef = column.columnDef.cell;
  if (typeof cellDef === "function") {
    const rendered = cellDef({
      row,
      column,
      table: row.table,
      getValue: () => row.getValue(columnId),
      renderValue: () => formatPrimitive(row.getValue(columnId)),
      cell: row.getAllCells().find((cell) => cell.column.id === columnId)!,
    } as never);
    if (typeof rendered === "string" || typeof rendered === "number") {
      return String(rendered);
    }
  }

  return formatPrimitive(row.getValue(columnId));
}

export function buildExportMatrix<TData extends RowData>(
  table: TableInstance<TData>,
  columnIds: string[],
): { headers: string[]; rows: string[][] } {
  const columns = columnIds
    .map((id) => table.getColumn(id))
    .filter((column): column is NonNullable<typeof column> => column != null);
  const headers = columns.map((column) => columnLabel(column));
  const exportRows = getExportRows(table);
  const rows = exportRows.map((row) =>
    columns.map((column) => resolveExportCellText(row, column.id)),
  );
  return { headers, rows };
}

export function escapeCsvCell(value: string): string {
  if (/[",\n\r;]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function buildCsvContent(headers: string[], rows: string[][]): string {
  const delimiter = ";";
  const headerLine = headers.map(escapeCsvCell).join(delimiter);
  const body = rows
    .map((line) => line.map(escapeCsvCell).join(delimiter))
    .join("\r\n");
  return `\uFEFF${headerLine}\r\n${body}`;
}

export function downloadCsv(filename: string, content: string): void {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = "noopener";
  anchor.click();
  URL.revokeObjectURL(url);
}

export function printExportTable(
  title: string,
  headers: string[],
  rows: string[][],
): void {
  const escapeHtml = (value: string) =>
    value
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const headHtml = headers.map((header) => `<th>${escapeHtml(header)}</th>`).join("");
  const bodyHtml = rows
    .map(
      (line) =>
        `<tr>${line.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`,
    )
    .join("");

  const generatedAt = new Date().toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
  });

  const html = `<!DOCTYPE html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <title>${escapeHtml(title)}</title>
    <style>
      body { font-family: system-ui, sans-serif; margin: 24px; color: #111; }
      h1 { font-size: 1.25rem; margin: 0 0 4px; }
      p { margin: 0 0 16px; font-size: 12px; color: #444; }
      table { width: 100%; border-collapse: collapse; font-size: 12px; }
      th, td { border: 1px solid #ccc; padding: 6px 8px; text-align: left; vertical-align: top; }
      th { background: #f4f4f4; }
      @media print {
        body { margin: 12px; }
      }
    </style>
  </head>
  <body>
    <h1>${escapeHtml(title)}</h1>
    <p>Gerado em ${escapeHtml(generatedAt)} · ${rows.length.toLocaleString("pt-BR")} registro(s) após filtros</p>
    <table>
      <thead><tr>${headHtml}</tr></thead>
      <tbody>${bodyHtml}</tbody>
    </table>
  </body>
</html>`;

  const iframe = document.createElement("iframe");
  iframe.setAttribute("title", title);
  iframe.setAttribute("aria-hidden", "true");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.srcdoc = html;
  iframe.onload = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      window.setTimeout(() => {
        iframe.remove();
      }, 60_000);
    }
  };
  document.body.appendChild(iframe);
}

function columnLabel(column: {
  id: string;
  columnDef: { header?: unknown };
}): string {
  return typeof column.columnDef.header === "string"
    ? column.columnDef.header
    : column.id;
}

function formatPrimitive(value: unknown): string {
  if (value == null) return "";
  if (typeof value === "boolean") return value ? "Sim" : "Não";
  return String(value);
}

export function exportFilename(tableId: string, extension: "csv"): string {
  const date = new Date().toISOString().slice(0, 10);
  const safeId = tableId.replace(/[^a-zA-Z0-9_-]+/g, "-");
  return `bcl-${safeId}-${date}.${extension}`;
}