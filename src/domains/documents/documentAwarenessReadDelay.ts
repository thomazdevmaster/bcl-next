/** Tempo mínimo de leitura antes de liberar a ciência no viewer. */
export const DOCUMENT_AWARENESS_READ_SECONDS = 15;

export function canSubmitDocumentAwarenessChoice(
  choice: "accept" | "decline" | null,
  acceptChecked: boolean,
  declineJustification: string,
): boolean {
  if (choice === "accept") {
    return acceptChecked;
  }
  if (choice === "decline") {
    return declineJustification.trim().length >= 10;
  }
  return false;
}