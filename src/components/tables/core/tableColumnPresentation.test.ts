import { describe, expect, it } from "vitest";

import {
  DEFAULT_COLUMN_PRESENTATION,
  mergeColumnPresentation,
} from "./tableColumnPresentation";

describe("mergeColumnPresentation", () => {
  it("aplica defaults de domínio quando não há preferência salva", () => {
    expect(
      mergeColumnPresentation(undefined, {
        defaultCellTextLayout: "wrap",
        filterInPanelDefault: false,
      }),
    ).toEqual({
      ...DEFAULT_COLUMN_PRESENTATION,
      cellTextLayout: "wrap",
      filterInPanel: false,
    });
  });

  it("preserva overrides do usuário sobre defaults", () => {
    expect(
      mergeColumnPresentation(
        { cellTextLayout: "truncate", filterInPanel: true },
        { defaultCellTextLayout: "wrap", filterInPanelDefault: false },
      ),
    ).toMatchObject({
      cellTextLayout: "truncate",
      filterInPanel: true,
    });
  });
});