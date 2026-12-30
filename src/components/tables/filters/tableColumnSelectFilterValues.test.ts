import { describe, expect, it } from "vitest";

import {
  getSelectFilterOptionValues,
  matchesAnySelectedInCellTokens,
  normalizeFilterSelectCellTokens,
} from "./tableColumnSelectFilterValues";

describe("tableColumnSelectFilterValues", () => {
  it("splits joined strings and arrays into tokens", () => {
    expect(normalizeFilterSelectCellTokens(["amigos", "musico"])).toEqual([
      "amigos",
      "musico",
    ]);
    expect(normalizeFilterSelectCellTokens("amigos,musico,socio")).toEqual([
      "amigos",
      "musico",
      "socio",
    ]);
  });

  it("matches quando qualquer perfil selecionado está na célula", () => {
    expect(
      matchesAnySelectedInCellTokens(["amigos", "musico", "socio"], ["socio"]),
    ).toBe(true);
    expect(
      matchesAnySelectedInCellTokens(["amigos", "musico"], ["socio"]),
    ).toBe(false);
    expect(
      matchesAnySelectedInCellTokens("amigos,musico,socio", ["musico"]),
    ).toBe(true);
  });

  it("flatten array facet options from faceted rows", () => {
    const column = {
      id: "roles",
      columnDef: { meta: { filterSelectFacet: "arrayElements" } },
      getFacetedRowModel: () => ({
        rows: [
          { getValue: () => ["amigos", "musico"] },
          { getValue: () => ["amigos", "socio"] },
        ],
      }),
      getFacetedUniqueValues: () => new Map(),
    };

    expect(getSelectFilterOptionValues(column as never, [])).toEqual([
      "amigos",
      "musico",
      "socio",
    ]);
  });

  it("uses fixed option list when configured on column meta", () => {
    const column = {
      id: "status",
      columnDef: {
        meta: { filterSelectOptions: ["draft", "submitted", "published"] },
      },
      getFacetedRowModel: () => ({ rows: [] }),
      getFacetedUniqueValues: () => new Map([["submitted", 1]]),
    };
    expect(getSelectFilterOptionValues(column as never, ["rejected"])).toEqual([
      "draft",
      "submitted",
      "published",
      "rejected",
    ]);
  });
});