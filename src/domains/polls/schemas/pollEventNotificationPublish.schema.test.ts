import { describe, expect, it } from "vitest";

import { pollEventNotificationPublishSchema } from "./pollEventNotificationPublish.schema";

describe("pollEventNotificationPublishSchema", () => {
  it("exige título e mensagem da notificação", () => {
    const ok = pollEventNotificationPublishSchema.safeParse({
      sendNotification: true,
      notificationTitle: "Assembleia",
      notificationBody: "Vote agora.",
    });
    expect(ok.success).toBe(true);

    const missing = pollEventNotificationPublishSchema.safeParse({
      sendNotification: true,
      notificationTitle: "",
      notificationBody: "Corpo",
    });
    expect(missing.success).toBe(false);
  });
});