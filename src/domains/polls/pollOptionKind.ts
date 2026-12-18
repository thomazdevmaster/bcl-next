export type PollOptionKind = "standard" | "other";

export const POLL_OTHER_DEFAULT_LABEL = "Outra";

export function pollDraftHasOtherOption(
  options: ReadonlyArray<{ optionKind?: PollOptionKind }>,
): boolean {
  return options.some((item) => item.optionKind === "other");
}