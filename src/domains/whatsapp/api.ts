import { apiFetch } from "@/lib/api";

import type {
  WhatsAppStatus,
  WhatsAppTestKind,
  WhatsAppTestMessageResponse,
  WhatsAppWebhookEvent,
} from "./types";

export function getWhatsAppStatus(): Promise<WhatsAppStatus> {
  return apiFetch<WhatsAppStatus>("/whatsapp/status");
}

export function getWhatsAppEvents(): Promise<WhatsAppWebhookEvent[]> {
  return apiFetch<WhatsAppWebhookEvent[]>("/whatsapp/events");
}

export function sendWhatsAppTestMessage(input: {
  to: string;
  kind: WhatsAppTestKind;
  body?: string;
}): Promise<WhatsAppTestMessageResponse> {
  return apiFetch<WhatsAppTestMessageResponse>("/whatsapp/test-message", {
    method: "POST",
    body: JSON.stringify({
      to: input.to,
      kind: input.kind,
      body: input.body ?? "",
    }),
  });
}
