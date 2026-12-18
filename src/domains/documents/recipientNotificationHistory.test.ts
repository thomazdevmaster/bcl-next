import { describe, expect, it } from "vitest";

import type { DocumentRecipientStatus } from "@/domains/documents/types";

import {
  buildRecipientNotificationHistory,
  groupRecipientNotificationHistory,
  recipientAwarenessSituation,
  recipientAwarenessSituationLabel,
} from "./recipientNotificationHistory";

const recipient: DocumentRecipientStatus = {
  userId: 10,
  displayName: "Ana",
  requiresAwareness: true,
  aware: false,
  awarenessIgnored: false,
  notifications: [
    {
      notificationId: 1,
      title: "Primeira",
      sentAt: "2026-01-01T10:00:00Z",
      awarenessDeadline: "2026-01-10T23:59:59Z",
    },
    {
      notificationId: 2,
      title: "Segunda",
      sentAt: "2026-02-01T10:00:00Z",
      awarenessDeadline: "2026-02-10T23:59:59Z",
    },
  ],
};

describe("buildRecipientNotificationHistory", () => {
  it("cria uma linha por notificação e marca a mais recente", () => {
    const rows = buildRecipientNotificationHistory([recipient]);
    expect(rows).toHaveLength(2);
    const latest = rows.find((row) => row.notification?.notificationId === 2);
    expect(latest?.isLatestForRecipient).toBe(true);
    const older = rows.find((row) => row.notification?.notificationId === 1);
    expect(older?.isLatestForRecipient).toBe(false);
  });

  it("ordena por destinatário e, dentro dele, notificação mais recente primeiro", () => {
    const rows = buildRecipientNotificationHistory([
      recipient,
      {
        userId: 20,
        displayName: "Bruno",
        notifications: [
          {
            notificationId: 5,
            title: "Única",
            sentAt: "2026-03-01T10:00:00Z",
          },
        ],
      },
    ]);
    expect(rows.map((row) => row.recipient.userId)).toEqual([10, 10, 20]);
    expect(rows.map((row) => row.notification?.notificationId)).toEqual([2, 1, 5]);
  });

  it("agrupa linhas contíguas por usuário", () => {
    const rows = buildRecipientNotificationHistory([recipient]);
    const groups = groupRecipientNotificationHistory(rows);
    expect(groups).toHaveLength(1);
    expect(groups[0]?.rows).toHaveLength(2);
  });
});

describe("recipientAwarenessSituation", () => {
  it("mantém notificação antiga como ciente quando há ciência registrada nela", () => {
    const awareRecipient: DocumentRecipientStatus = {
      ...recipient,
      aware: false,
      notifications: [
        {
          notificationId: 1,
          title: "Primeira",
          sentAt: "2026-01-01T10:00:00Z",
          aware: true,
          awareAt: "2026-01-05T12:00:00Z",
        },
        {
          notificationId: 2,
          title: "Segunda",
          sentAt: "2026-02-01T10:00:00Z",
          aware: false,
        },
      ],
    };
    const rows = buildRecipientNotificationHistory([awareRecipient]);
    const older = rows.find((row) => row.notification?.notificationId === 1);
    expect(recipientAwarenessSituation(older!, true)).toBe("aware");
    const latest = rows.find((row) => row.notification?.notificationId === 2);
    expect(recipientAwarenessSituation(latest!, true)).toBe("pending");
  });

  it("marca notificação antiga sem ciência como não atendida", () => {
    const rows = buildRecipientNotificationHistory([recipient]);
    const older = rows.find((row) => row.notification?.notificationId === 1);
    expect(recipientAwarenessSituation(older!, true)).toBe("unanswered");
  });

  it("marca recusa na notificação mais recente", () => {
    const declinedRecipient: DocumentRecipientStatus = {
      ...recipient,
      aware: false,
      awarenessDeclined: true,
      awarenessDeclineJustification: "Não concordo com a cláusula 4.",
      notifications: [
        {
          notificationId: 2,
          title: "Segunda",
          sentAt: "2026-02-01T10:00:00Z",
          awarenessDeclined: true,
          awarenessDeclineJustification: "Não concordo com a cláusula 4.",
        },
      ],
    };
    const rows = buildRecipientNotificationHistory([declinedRecipient]);
    const latest = rows.find((row) => row.notification?.notificationId === 2);
    expect(recipientAwarenessSituation(latest!, true)).toBe("declined");
    expect(recipientAwarenessSituationLabel("declined")).toBe("Não concordou");
  });
});