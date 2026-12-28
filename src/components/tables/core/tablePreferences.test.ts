import { describe, expect, it } from "vitest";

import type { TableState } from "./table-features";
import {
  parseTablePreferences,
  serializeTablePreferences,
  tableHasActiveQueryState,
} from "./tablePreferences";

const validPreferences = {
  version: 1,
  columnPresentations: {
    title: {
      alignment: "left" as const,
      verticalAlignment: "middle" as const,
      textTransform: "none" as const,
      bold: false,
      italic: false,
      underline: false,
      strikethrough: false,
      textColor: null,
      cellColor: null,
      cellTextLayout: "truncate" as const,
      filterInPanel: true,
    },
  },
  columnOrder: ["title"],
  columnPinning: { start: [], end: [] },
  columnSizing: { title: 180 },
  columnVisibility: { title: true },
};

const baseTableState = {
  columnOrder: ["title"],
  columnPinning: { start: [], end: [] },
  columnSizing: { title: 180 },
  columnVisibility: { title: true },
  columnFilters: [],
  globalFilter: "",
  sorting: [],
} as TableState;

describe("parseTablePreferences", () => {
  it("accepts a complete persisted table preference record", () => {
    expect(parseTablePreferences(validPreferences)).toEqual(validPreferences);
  });

  it("accepts apresentações legadas sem cellTextLayout nem filterInPanel", () => {
    const legacy = {
      ...validPreferences,
      columnPresentations: {
        title: {
          alignment: "left" as const,
          verticalAlignment: "middle" as const,
          textTransform: "none" as const,
          bold: false,
          italic: false,
          underline: false,
          strikethrough: false,
          textColor: null,
          cellColor: null,
        },
      },
    };
    expect(parseTablePreferences(legacy)).toEqual(legacy);
  });

  it("accepts ordenação, filtros por coluna e busca global", () => {
    const withQuery = {
      ...validPreferences,
      sorting: [{ id: "title", desc: false }],
      columnFilters: [{ id: "title", value: "ana" }],
      globalFilter: "teste",
    };
    expect(parseTablePreferences(withQuery)).toEqual(withQuery);
  });

  it("rejects invalid roots, versions, column orders, and presentations", () => {
    expect(parseTablePreferences(null)).toBeNull();
    expect(parseTablePreferences([])).toBeNull();
    expect(parseTablePreferences({ ...validPreferences, version: 2 })).toBeNull();
    expect(
      parseTablePreferences({ ...validPreferences, columnOrder: ["title", 2] }),
    ).toBeNull();
    expect(
      parseTablePreferences({
        ...validPreferences,
        columnPresentations: {
          title: { ...validPreferences.columnPresentations.title, bold: "yes" },
        },
      }),
    ).toBeNull();
  });

  it("rejects filtros ou ordenação inválidos", () => {
    expect(
      parseTablePreferences({
        ...validPreferences,
        sorting: [{ id: "title", desc: "asc" }],
      }),
    ).toBeNull();
    expect(
      parseTablePreferences({
        ...validPreferences,
        columnFilters: [{ id: 1, value: "x" }],
      }),
    ).toBeNull();
    expect(
      parseTablePreferences({
        ...validPreferences,
        globalFilter: 12,
      }),
    ).toBeNull();
  });
});

describe("serializeTablePreferences", () => {
  it("inclui ordenação e filtros quando persistQueryState está ativo", () => {
    const serialized = serializeTablePreferences(
      {
        ...baseTableState,
        sorting: [{ id: "title", desc: true }],
        columnFilters: [{ id: "title", value: ["Ativa"] }],
        globalFilter: "maria",
      },
      validPreferences.columnPresentations,
      { persistQueryState: true },
    );
    const parsed = JSON.parse(serialized) as Record<string, unknown>;
    expect(parsed.sorting).toEqual([{ id: "title", desc: true }]);
    expect(parsed.columnFilters).toEqual([
      { id: "title", value: ["Ativa"] },
    ]);
    expect(parsed.globalFilter).toBe("maria");
  });

  it("omite ordenação e filtros sem persistQueryState", () => {
    const serialized = serializeTablePreferences(
      {
        ...baseTableState,
        sorting: [{ id: "title", desc: true }],
        globalFilter: "maria",
      },
      validPreferences.columnPresentations,
    );
    const parsed = JSON.parse(serialized) as Record<string, unknown>;
    expect(parsed.sorting).toBeUndefined();
    expect(parsed.globalFilter).toBeUndefined();
  });
});

describe("tableHasActiveQueryState", () => {
  it("detecta busca, filtros ou ordenação", () => {
    expect(tableHasActiveQueryState(baseTableState)).toBe(false);
    expect(
      tableHasActiveQueryState({ ...baseTableState, globalFilter: "  a  " }),
    ).toBe(true);
    expect(
      tableHasActiveQueryState({
        ...baseTableState,
        columnFilters: [{ id: "title", value: "x" }],
      }),
    ).toBe(true);
    expect(
      tableHasActiveQueryState({
        ...baseTableState,
        sorting: [{ id: "title", desc: false }],
      }),
    ).toBe(true);
  });
});