// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { WhatsAppInboxPanel } from "./WhatsAppInboxPanel";

vi.mock("@/domains/whatsapp/api", () => ({
  getWhatsAppConversations: vi.fn().mockResolvedValue([
    {
      waId: "5535999998888",
      userId: 3,
      displayName: "Maria Silva",
      optedIn: true,
      sessionOpen: true,
      lastMessageId: 1,
      lastDirection: "inbound",
      lastBody: "Olá",
      lastDeliveryStatus: "delivered",
      lastAt: "2026-01-01T12:00:00Z",
    },
  ]),
  getWhatsAppConversationContext: vi.fn(),
  getWhatsAppConversationMessages: vi.fn(),
  sendWhatsAppConversationMessage: vi.fn(),
  getUserWhatsAppSession: vi.fn(),
}));

vi.mock("@/domains/notifications/api", () => ({
  findNotificationRecipients: vi.fn().mockResolvedValue([]),
}));

describe("WhatsAppInboxPanel", () => {
  it("lists conversations and new chat button", async () => {
    render(<WhatsAppInboxPanel canSend />);
    expect(await screen.findByText("Maria Silva")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Nova" })).toBeTruthy();
  });
});