import { describe, expect, it } from "vitest";

import { notificationPreferencesSchema } from "./preferences.schema";

describe("notificationPreferencesSchema", () => {
  it("accepts pushEnabled per type", () => {
    const values = Object.fromEntries(
      notificationPreferencesSchema.keyof().options.map((type) => [
        type,
        { portalEnabled: true, emailEnabled: false, pushEnabled: true, whatsappEnabled: false },
      ]),
    );
    expect(notificationPreferencesSchema.safeParse(values).success).toBe(true);
  });
});