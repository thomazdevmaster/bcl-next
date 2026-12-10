import { describe, expect, it } from "vitest";

import { pollEventAudienceDefaultValues } from "@/domains/polls/schemas/pollEventAudience.schema";

import { mergeParticipantRecipientsIntoAudience } from "./publishNotificationAudience";

describe("mergeParticipantRecipientsIntoAudience", () => {
  it("inclui userIds dos participantes sem duplicar", () => {
    const merged = mergeParticipantRecipientsIntoAudience(
      { ...pollEventAudienceDefaultValues, userIds: ["5"], roleKeys: ["aluno"] },
      [
        { userId: 5, displayName: "A", attendanceStatus: "pending" },
        { userId: 34, displayName: "B", attendanceStatus: "pending" },
      ],
    );
    expect(merged.userIds).toEqual(["5", "34"]);
    expect(merged.roleKeys).toEqual(["aluno"]);
  });
});