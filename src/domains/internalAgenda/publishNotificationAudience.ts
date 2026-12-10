import type { PollEventAudienceFormValues } from "@/domains/polls/schemas/pollEventAudience.schema";

import type { InternalAgendaParticipantRow } from "./types";

/** Une participantes já convidados ao snapshot de audiência do formulário de publicação. */
export function mergeParticipantRecipientsIntoAudience(
  base: PollEventAudienceFormValues,
  recipients: InternalAgendaParticipantRow[],
): PollEventAudienceFormValues {
  const userIds = [
    ...new Set([
      ...base.userIds,
      ...recipients.map((row) => String(row.userId)),
    ]),
  ];
  return { ...base, userIds };
}