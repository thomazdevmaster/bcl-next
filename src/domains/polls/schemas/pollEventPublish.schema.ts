import type { PollPublishFormValues } from "./pollPublish.schema";
import { toPollPublishPayload } from "./pollPublish.schema";

export function toPollEventPublishPayload(
  pollIds: number[],
  values: PollPublishFormValues,
  secretBallot?: boolean,
) {
  const base = toPollPublishPayload(values);
  return {
    ...base,
    pollIds,
    ...(secretBallot !== undefined ? { secretBallot } : {}),
  };
}