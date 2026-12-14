/** @vitest-environment jsdom */
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createRef } from "react";

const getNotifications = vi.fn();
vi.mock("@/domains/notifications/api", () => ({
  getNotifications: (...args: unknown[]) => getNotifications(...args),
  archiveNotification: vi.fn(),
  bulkUpdateNotifications: vi.fn(),
  markNotificationRead: vi.fn(),
  markNotificationUnread: vi.fn(),
}));

vi.mock("@/domains/notifications/links", () => ({
  resolveNotificationLink: () => ({ href: "/enquetes/14", external: false }),
}));

import { NotificationInbox } from "./NotificationInbox";

describe("NotificationInbox type badge", () => {
  beforeEach(() => {
    getNotifications.mockReset();
    HTMLDialogElement.prototype.showModal = function showModal(
      this: HTMLDialogElement,
    ) {
      this.setAttribute("open", "");
    };
    HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
      this.removeAttribute("open");
    };
  });

  afterEach(cleanup);

  it("mostra o tipo Enquete e Documento em cada item", async () => {
    getNotifications.mockResolvedValue({
      items: [
        {
          id: 1,
          type: "poll_published",
          title: "Vote agora",
          body: "Há uma enquete",
          targetUrl: "/enquetes/14",
          payload: { pollId: 14 },
          actorUserId: null,
          createdAt: "2026-12-14T12:00:00.000Z",
          readAt: null,
          archived: false,
        },
        {
          id: 2,
          type: "document_file",
          title: "Ata publicada",
          body: "Confirme a ciência",
          targetUrl: "/documentos/6",
          payload: { documentId: 6 },
          actorUserId: null,
          createdAt: "2026-12-14T11:00:00.000Z",
          readAt: null,
          archived: false,
        },
        {
          id: 3,
          type: "admin_message",
          title: "Aviso geral",
          body: "Reunião amanhã",
          targetUrl: null,
          payload: null,
          actorUserId: null,
          createdAt: "2026-12-14T10:00:00.000Z",
          readAt: null,
          archived: false,
        },
      ],
      nextCursor: null,
      hasMore: false,
    });

    render(
      <NotificationInbox
        open
        onClose={() => undefined}
        onUnreadCountRefresh={async () => undefined}
        countError={null}
        returnFocusRef={createRef<HTMLButtonElement>()}
      />,
    );

    await waitFor(() => {
      expect(screen.getByText("Vote agora")).toBeTruthy();
    });
    expect(screen.getAllByText("Enquete").length).toBeGreaterThan(0);
    expect(screen.getByText("Documento")).toBeTruthy();
    expect(screen.getByText("Aviso")).toBeTruthy();
  });
});
