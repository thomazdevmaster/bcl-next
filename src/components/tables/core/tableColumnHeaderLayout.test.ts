import { describe, expect, it } from "vitest";

import type { TableColumnDef } from "./table-features";
import {
  isCompactTableColumnHeader,
  minSizeForColumnDef,
  TABLE_COLUMN_COMPACT_BELOW_PX,
  TABLE_COLUMN_MIN_SIZE_DEFAULT,
  TABLE_COLUMN_MIN_SIZE_WITH_INLINE_FILTER,
  withTableColumnMinSize,
} from "./tableColumnHeaderLayout";

describe("tableColumnHeaderLayout", () => {
  it("detecta modo compacto pelo limiar", () => {
    expect(isCompactTableColumnHeader(0)).toBe(false);
    expect(isCompactTableColumnHeader(199)).toBe(true);
    expect(isCompactTableColumnHeader(TABLE_COLUMN_COMPACT_BELOW_PX)).toBe(
      false,
    );
  });

  it("define piso de largura conforme tipo de filtro", () => {
    const base = {
      accessorKey: "name",
    } as TableColumnDef<Record<string, unknown>>;
    expect(minSizeForColumnDef({ ...base, enableColumnFilter: false })).toBe(
      TABLE_COLUMN_MIN_SIZE_DEFAULT,
    );
    expect(minSizeForColumnDef({ ...base, meta: { filterVariant: "select" } })).toBe(
      TABLE_COLUMN_MIN_SIZE_WITH_INLINE_FILTER,
    );
    expect(minSizeForColumnDef({ ...base, meta: { filterVariant: "date" } })).toBe(
      TABLE_COLUMN_MIN_SIZE_DEFAULT,
    );
  });

  it("não reduz minSize definido na coluna", () => {
    const widened = withTableColumnMinSize({
      accessorKey: "x",
      minSize: 240,
      meta: { filterVariant: "text" },
    } as TableColumnDef<Record<string, unknown>>);
    expect(widened.minSize).toBe(240);
  });
});