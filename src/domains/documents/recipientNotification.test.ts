import { describe, expect, it } from "vitest";

import type { DocumentRecipientStatus } from "@/domains/documents/types";

import { canResendNotificationToRecipient } from "./recipientNotification";

const baseRecipient: DocumentRecipientStatus = {
  userId: 1,
  displayName: "Aluno",
  username: "aluno",
  requiresAwareness: true,
  aware: false,
  awarenessIgnored: false,
  requiresAttendance: false,
  attendanceConfirmed: false,
};

describe("canResendNotificationToRecipient", () => {
  const opts = { canManage: true, publishedWithFile: true };

  it("permite reenvio para pendente de ciência", () => {
    expect(canResendNotificationToRecipient(baseRecipient, opts)).toBe(true);
  });

  it("bloqueia reenvio quando o destinatário já está ciente", () => {
    expect(
      canResendNotificationToRecipient(
        { ...baseRecipient, aware: true, awareAt: "2026-01-01T12:00:00Z" },
        opts,
      ),
    ).toBe(false);
  });

  it("bloqueia reenvio quando o destinatário não concordou", () => {
    expect(
      canResendNotificationToRecipient(
        { ...baseRecipient, awarenessDeclined: true },
        opts,
      ),
    ).toBe(false);
  });

  it("permite reenvio sem exigência de ciência mesmo com presença confirmada", () => {
    expect(
      canResendNotificationToRecipient(
        {
          ...baseRecipient,
          requiresAwareness: false,
          requiresAttendance: true,
          attendanceConfirmed: true,
        },
        opts,
      ),
    ).toBe(true);
  });
});