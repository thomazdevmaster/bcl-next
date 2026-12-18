export const TABLE_ROW_CONTROLS_COLUMN_ID = "__table_row_controls";
export const TABLE_ROW_ACTIONS_COLUMN_ID = "__table_row_actions";

const INTERNAL_TABLE_COLUMN_IDS = new Set([
  TABLE_ROW_CONTROLS_COLUMN_ID,
  TABLE_ROW_ACTIONS_COLUMN_ID,
]);

export function isInternalTableColumnId(columnId: string): boolean {
  return INTERNAL_TABLE_COLUMN_IDS.has(columnId);
}