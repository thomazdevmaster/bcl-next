import { describe, expect, it } from "vitest";

import { createInternalAgendaPublishSchema } from "./publish.schema";

const validBase = {
  publishOnAgenda: true,
  sendNotification: true,
  notificationTitle: "Título",
  notificationBody: "Corpo",
  requiresAwareness: false,
  requiresAttendance: false,
  awarenessDeadline: "",
  roleKeys: [] as string[],
  userIds: [] as string[],
  boardMembers: false,
  associateCategoryIds: [] as string[],
};

describe("createInternalAgendaPublishSchema", () => {
  it("exige audiência quando não há participantes", () => {
    const result = createInternalAgendaPublishSchema(0).safeParse(validBase);
    expect(result.success).toBe(false);
  });

  it("aceita publicação com notificação quando há participantes no item", () => {
    const result = createInternalAgendaPublishSchema(1).safeParse(validBase);
    expect(result.success).toBe(true);
  });
});