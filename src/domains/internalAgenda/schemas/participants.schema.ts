import { z } from "zod";

import {
  pollEventAudienceDefaultValues,
  pollEventAudienceSchema,
} from "@/domains/polls/schemas/pollEventAudience.schema";

const inviteCopySchema = z.object({
  notificationTitle: z.string().max(120),
  notificationBody: z.string().max(5000),
});

export const internalAgendaParticipantsSchema = z.intersection(
  pollEventAudienceSchema,
  inviteCopySchema,
);

export type InternalAgendaParticipantsFormValues = z.infer<
  typeof internalAgendaParticipantsSchema
>;

export const internalAgendaParticipantsDefaultValues: InternalAgendaParticipantsFormValues =
  {
    ...pollEventAudienceDefaultValues,
    notificationTitle: "",
    notificationBody: "",
  };