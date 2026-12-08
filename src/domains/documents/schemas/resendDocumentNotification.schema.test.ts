import { describe, expect, it } from "vitest";

import { resendDocumentNotificationPayload } from "./resendDocumentNotification.schema";

describe("resendDocumentNotificationPayload", () => {
  it("normaliza prazo quando o documento exige ciência", () => {
    expect(
      resendDocumentNotificationPayload(
        { awarenessDeadline: "2026-12-15" },
        true,
      ),
    ).toEqual({ awarenessDeadline: "2026-12-15T23:59:59.999Z" });
  });

  it("ignora prazo quando o documento não exige ciência", () => {
    expect(
      resendDocumentNotificationPayload(
        { awarenessDeadline: "2026-12-15" },
        false,
      ),
    ).toEqual({});
  });
});