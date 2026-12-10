import { describe, expect, it } from "vitest";

import { pollPublishDefaultValues } from "./pollPublish.schema";
import { toPollEventPublishPayload } from "./pollEventPublish.schema";

describe("pollEventPublish.schema", () => {
  it("includes poll ids and notification payload", () => {
    const payload = toPollEventPublishPayload(
      [10, 11],
      {
        ...pollPublishDefaultValues,
        sendNotification: true,
        notificationTitle: "Vote",
        notificationBody: "Corpo",
        roleKeys: ["musico"],
        userIds: [],
        boardMembers: false,
        associateCategoryIds: [],
      },
      true,
    );

    expect(payload.pollIds).toEqual([10, 11]);
    expect(payload.sendNotification).toBe(true);
    expect(payload.secretBallot).toBe(true);
    expect(payload.audience.roleKeys).toContain("musico");
  });
});