// @vitest-environment jsdom

import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { UserWhatsAppThread } from "./UserWhatsAppThread";

vi.mock("@/domains/whatsapp/api", () => ({
  getUserWhatsAppMessages: vi.fn().mockResolvedValue([
    {
      id: 1,
      direction: "outbound",
      body: "Olá",
      sentAt: "2026-01-01T12:00:00Z",
      deliveryStatus: "sent",
      notificationId: null,
      documentId: null,
      documentRequiresAwareness: false,
    },
  ]),
  getUserWhatsAppSession: vi.fn().mockResolvedValue({
    sessionOpen: true,
    optedIn: true,
  }),
  sendUserWhatsAppMessage: vi.fn(),
}));

describe("UserWhatsAppThread", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("loads and shows message history", async () => {
    render(<UserWhatsAppThread userId={42} canSend={false} />);
    await waitFor(() => {
      expect(screen.getByText("Olá")).toBeTruthy();
    });
    expect(screen.getByText(/aceite ativo/i)).toBeTruthy();
  });
});