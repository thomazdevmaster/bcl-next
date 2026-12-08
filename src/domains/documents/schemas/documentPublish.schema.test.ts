import { describe, expect, it } from "vitest";

import {
  awarenessDeadlineForApi,
  toDocumentPublishPayload,
} from "./documentPublish.schema";

describe("awarenessDeadlineForApi", () => {
  it("converte data do calendário para ISO instante", () => {
    expect(awarenessDeadlineForApi("2026-12-09")).toBe(
      "2026-12-09T23:59:59.999Z",
    );
  });

  it("preserva valor já com horário", () => {
    expect(awarenessDeadlineForApi("2026-12-09T12:00:00Z")).toBe(
      "2026-12-09T12:00:00Z",
    );
  });
});

describe("toDocumentPublishPayload", () => {
  it("normaliza prazo de ciência no payload", () => {
    const payload = toDocumentPublishPayload({
      sendNotification: true,
      notificationTitle: "Título",
      notificationBody: "Corpo",
      requiresAwareness: true,
      requiresAttendance: false,
      awarenessDeadline: "2026-12-09",
      roleKeys: ["admin"],
      userIds: [],
      boardMembers: false,
      associateCategoryIds: [],
    });
    expect(payload.awarenessDeadline).toBe("2026-12-09T23:59:59.999Z");
  });
});