export type TableColumnAlignment = "left" | "center" | "right";
export type TableColumnVerticalAlignment = "top" | "middle" | "bottom";
export type TableColumnTextTransform = "none" | "uppercase" | "lowercase";
export type TableColumnCellTextLayout = "truncate" | "wrap";

export interface TableColumnPresentation {
  alignment: TableColumnAlignment;
  verticalAlignment: TableColumnVerticalAlignment;
  textTransform: TableColumnTextTransform;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strikethrough: boolean;
  textColor: string | null;
  cellColor: string | null;
  cellTextLayout: TableColumnCellTextLayout;
  filterInPanel: boolean;
}

export const DEFAULT_COLUMN_PRESENTATION: TableColumnPresentation = {
  alignment: "left",
  verticalAlignment: "middle",
  textTransform: "none",
  bold: false,
  italic: false,
  underline: false,
  strikethrough: false,
  textColor: null,
  cellColor: null,
  cellTextLayout: "truncate",
  filterInPanel: true,
};

/** Normaliza apresentação salva (prefs antigas) com defaults e meta da coluna. */
export function mergeColumnPresentation(
  stored: Partial<TableColumnPresentation> | undefined,
  columnDefaults?: {
    defaultCellTextLayout?: TableColumnCellTextLayout;
    filterInPanelDefault?: boolean;
  },
): TableColumnPresentation {
  return {
    ...DEFAULT_COLUMN_PRESENTATION,
    ...(columnDefaults?.defaultCellTextLayout
      ? { cellTextLayout: columnDefaults.defaultCellTextLayout }
      : {}),
    ...(columnDefaults?.filterInPanelDefault !== undefined
      ? { filterInPanel: columnDefaults.filterInPanelDefault }
      : {}),
    ...stored,
    cellTextLayout:
      stored?.cellTextLayout ??
      columnDefaults?.defaultCellTextLayout ??
      DEFAULT_COLUMN_PRESENTATION.cellTextLayout,
    filterInPanel:
      stored?.filterInPanel ??
      columnDefaults?.filterInPanelDefault ??
      DEFAULT_COLUMN_PRESENTATION.filterInPanel,
  };
}

export function getColumnPresentationClasses(presentation: TableColumnPresentation): string {
  const alignmentClass = {
    left: "text-left",
    center: "text-center",
    right: "text-right",
  }[presentation.alignment];
  const verticalAlignmentClass = {
    top: "align-top",
    middle: "align-middle",
    bottom: "align-bottom",
  }[presentation.verticalAlignment];
  const transformClass = {
    none: "normal-case",
    uppercase: "uppercase",
    lowercase: "lowercase",
  }[presentation.textTransform];
  const decorationClass = presentation.underline && presentation.strikethrough
    ? "[text-decoration-line:underline_line-through]"
    : presentation.underline
      ? "underline"
      : presentation.strikethrough
        ? "line-through"
        : "";

  return [
    alignmentClass,
    verticalAlignmentClass,
    transformClass,
    presentation.bold ? "font-bold" : "",
    presentation.italic ? "italic" : "",
    decorationClass,
  ].filter(Boolean).join(" ");
}
