import { describe, expect, it } from "vitest";

import { DEFAULT_COLUMN_PRESENTATION } from "../core/tableColumnPresentation";
import {
  columnShowsInFilterPanel,
  filterVariantLabel,
} from "./tableFilterPanelColumns";

describe("tableFilterPanelColumns", () => {
  it("label filter variants in Portuguese", () => {
    expect(filterVariantLabel("text")).toBe("Texto");
    expect(filterVariantLabel("select")).toBe("Lista de valores");
    expect(filterVariantLabel("date")).toBe("Intervalo de datas");
  });

  it("respects filterInPanel on presentation", () => {
    const column = {
      id: "email",
      getCanFilter: () => true,
      getIsVisible: () => true,
      columnDef: { meta: { filterInPanelDefault: true } },
    };
    expect(
      columnShowsInFilterPanel(column as never, {
        email: { ...DEFAULT_COLUMN_PRESENTATION, filterInPanel: false },
      }),
    ).toBe(false);
    expect(columnShowsInFilterPanel(column as never, {})).toBe(true);
  });
});