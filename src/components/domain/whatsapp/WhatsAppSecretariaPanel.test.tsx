// @vitest-environment jsdom

import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { WhatsAppSecretariaPanel } from "./WhatsAppSecretariaPanel";

const sendWhatsAppTestMessage = vi.fn();

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({
    roles: ["secretario"],
    permissions: ["whatsapp:read", "whatsapp:create"],
  }),
}));

vi.mock("@/domains/whatsapp/api", () => ({
  getWhatsAppStatus: vi.fn(async () => ({
    enabled: true,
    sendConfigured: true,
    verifyConfigured: true,
    signatureConfigured: true,
    phoneNumberIdSet: true,
    graphApiVersion: "v21.0",
    webhookUrl: "http://localhost:8080/webhooks/whatsapp",
    localWebhookUrl: "http://localhost:8080/webhooks/whatsapp",
    localhostBlocked: true,
    verifyToken: "token-bcl",
  })),
  getWhatsAppEvents: vi.fn(async () => [
    {
      id: 7,
      receivedAt: "2026-12-17T10:00:00Z",
      field: "messages",
      objectType: "whatsapp_business_account",
      signatureValid: true,
      preview: "{\"object\":\"whatsapp_business_account\"}",
    },
  ]),
  sendWhatsAppTestMessage: (...args: unknown[]) =>
    sendWhatsAppTestMessage(...args),
}));

afterEach(() => {
  cleanup();
  sendWhatsAppTestMessage.mockReset();
});

describe("WhatsAppSecretariaPanel", () => {
  it("showsWebhookSetupLocalhostHintAndRecentEvents", async () => {
    render(<WhatsAppSecretariaPanel />);

    expect(
      await screen.findByRole("heading", { name: "WhatsApp" }),
    ).toBeTruthy();
    expect(screen.getByText("Webhook em localhost")).toBeTruthy();
    expect(
      screen.getByText("http://localhost:8080/webhooks/whatsapp"),
    ).toBeTruthy();
    expect(screen.getByText("token-bcl")).toBeTruthy();
    expect(await screen.findByText(/messages · #7/)).toBeTruthy();
  });

  it("sendsHelloWorldTestFromSecretariaButton", async () => {
    sendWhatsAppTestMessage.mockResolvedValue({
      to: "5535999998888",
      kind: "hello_world",
      messageId: "wamid.TEST",
    });
    const user = userEvent.setup();
    render(<WhatsAppSecretariaPanel />);

    const phone = await screen.findByRole("textbox", {
      name: /Telefone de destino/,
    });
    await user.type(phone, "35999998888");
    await user.click(
      screen.getByRole("button", { name: "Enviar teste no WhatsApp" }),
    );

    await waitFor(() => {
      expect(sendWhatsAppTestMessage).toHaveBeenCalledWith({
        to: "(35) 99999-8888",
        kind: "hello_world",
        body: "Olá! Esta é uma mensagem de teste da secretaria da Banda Carmelitana.",
      });
    });
    expect(
      await screen.findByText(/Teste aceito pela Meta para 5535999998888/),
    ).toBeTruthy();
  });
});
