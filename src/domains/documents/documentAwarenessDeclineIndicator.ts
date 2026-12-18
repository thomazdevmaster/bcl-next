import type { DocumentRecord } from "./types";

export function awarenessDeclineCount(
  record: Pick<DocumentRecord, "requiresAwareness" | "awarenessDeclinedCount">,
): number {
  if (!record.requiresAwareness) {
    return 0;
  }
  const count = record.awarenessDeclinedCount ?? 0;
  return count > 0 ? count : 0;
}

export function documentHasMandatoryAwarenessDeclines(
  record: Pick<DocumentRecord, "requiresAwareness" | "awarenessDeclinedCount">,
): boolean {
  return awarenessDeclineCount(record) > 0;
}

export function documentAwarenessDeclineTooltip(count: number): string {
  if (count === 1) {
    return "1 destinatário não concordou com o aceite obrigatório.";
  }
  return `${count} destinatários não concordaram com o aceite obrigatório.`;
}