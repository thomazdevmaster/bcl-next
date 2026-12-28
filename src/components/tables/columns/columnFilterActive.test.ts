import { describe, expect, it } from "vitest";

import { isColumnFilterActive } from "./columnFilterActive";

describe("isColumnFilterActive", () => {
  it("returns false when there is no filter value", () => {
    const column = {
      getFilterValue: () => undefined,
      columnDef: { meta: { filterVariant: "text" } },
    };
    expect(isColumnFilterActive(column as never)).toBe(false);
  });

  it("returns true for non-empty text filter", () => {
    const column = {
      getFilterValue: () => "ana",
      columnDef: { meta: { filterVariant: "text" } },
    };
    expect(isColumnFilterActive(column as never)).toBe(true);
  });

  it("returns true for structured text filter with text", () => {
    const column = {
      getFilterValue: () => ({ text: "ana", match: "contains" }),
      columnDef: { meta: { filterVariant: "text" } },
    };
    expect(isColumnFilterActive(column as never)).toBe(true);
  });

  it("returns true when a range filter has a bound set", () => {
    const column = {
      getFilterValue: () => [undefined, 10],
      columnDef: { meta: { filterVariant: "date" } },
    };
    expect(isColumnFilterActive(column as never)).toBe(true);
  });

  it("returns true when select filter has values", () => {
    const column = {
      getFilterValue: () => ["Ativa"],
      columnDef: { meta: { filterVariant: "select" } },
    };
    expect(isColumnFilterActive(column as never)).toBe(true);
  });
});