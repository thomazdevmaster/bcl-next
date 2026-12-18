/** @vitest-environment jsdom */

import { afterEach, describe, expect, it, vi } from "vitest";

import {
  buildCsvContent,
  escapeCsvCell,
  exportFilename,
  getExportRows,
  printExportTable,
} from "./tableExport";

describe("tableExport", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    vi.restoreAllMocks();
  });

  it("escapes CSV cells with semicolons and quotes", () => {
    expect(escapeCsvCell("simples")).toBe("simples");
    expect(escapeCsvCell('com "aspas"')).toBe('"com ""aspas"""');
    expect(escapeCsvCell("a;b")).toBe('"a;b"');
    expect(escapeCsvCell("linha\nnova")).toBe('"linha\nnova"');
  });

  it("builds UTF-8 CSV with semicolon delimiter for Excel pt-BR", () => {
    const content = buildCsvContent(
      ["Nome", "Valor"],
      [
        ["Ana", "1.234,50"],
        ['Empresa "X"', "sim"],
      ],
    );
    expect(content.startsWith("\uFEFF")).toBe(true);
    expect(content).toContain("Nome;Valor");
    expect(content).toContain('"Empresa ""X""";sim');
  });

  it("uses getPrePaginatedRowModel on TanStack Table v9", () => {
    const leafRow = { subRows: [] as unknown[] };
    const getPrePaginatedRowModel = vi.fn(() => ({ flatRows: [leafRow] }));
    const getFilteredRowModel = vi.fn();

    const rows = getExportRows({
      getPrePaginatedRowModel,
      getFilteredRowModel,
    } as never);

    expect(getPrePaginatedRowModel).toHaveBeenCalled();
    expect(getFilteredRowModel).not.toHaveBeenCalled();
    expect(rows).toEqual([leafRow]);
  });

  it("mounts a hidden iframe and triggers print", () => {
    const print = vi.fn();
    const focus = vi.fn();
    const createElement = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation((tagName, options) => {
      const element = createElement(tagName, options);
      if (tagName.toLowerCase() === "iframe") {
        Object.defineProperty(element, "contentWindow", {
          value: { focus, print },
          configurable: true,
        });
      }
      return element;
    });

    printExportTable("Pessoas", ["Nome"], [["Ana"]]);

    const iframe = document.body.querySelector("iframe");
    expect(iframe).not.toBeNull();
    expect(iframe?.srcdoc).toContain("Ana");
    iframe?.onload?.(new Event("load"));
    expect(focus).toHaveBeenCalled();
    expect(print).toHaveBeenCalled();
  });

  it("builds a stable export filename from the table id", () => {
    expect(exportFilename("people", "csv")).toMatch(
      /^bcl-people-\d{4}-\d{2}-\d{2}\.csv$/,
    );
    expect(exportFilename("minha tabela!", "csv")).toMatch(
      /^bcl-minha-tabela--\d{4}-\d{2}-\d{2}\.csv$/,
    );
  });
});