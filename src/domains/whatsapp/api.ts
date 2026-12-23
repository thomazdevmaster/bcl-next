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

export function getWhatsAppConversations(): Promise<WhatsAppConversationSummary[]> {
  return apiFetch<WhatsAppConversationSummary[]>("/whatsapp/conversations");
}

export function getWhatsAppConversationContext(
  waId: string,
): Promise<WhatsAppConversationContext> {
  return apiFetch<WhatsAppConversationContext>(
    `/whatsapp/conversations/${encodeURIComponent(waId)}/context`,
  );
}

export function getWhatsAppConversationMessages(
  waId: string,
): Promise<WhatsAppThreadMessage[]> {
  return apiFetch<WhatsAppThreadMessage[]>(
    `/whatsapp/conversations/${encodeURIComponent(waId)}/messages`,
  );
}

export function sendWhatsAppConversationMessage(
  waId: string,
  body: string,
): Promise<WhatsAppThreadMessage> {
  return apiFetch<WhatsAppThreadMessage>(
    `/whatsapp/conversations/${encodeURIComponent(waId)}/messages`,
    {
      method: "POST",
      body: JSON.stringify({ body }),
    },
  );
}

export type WhatsAppThreadMessage = {
  id: number;
  waId?: string | null;
  direction: "inbound" | "outbound";
  body: string | null;
  templateName: string | null;
  notificationId: number | null;
  deliveryStatus: string | null;
  sentAt: string | null;
  documentId: number | null;
  requiresAwareness: boolean;
  dryRun?: boolean;
  cloudApiRequest?: unknown;
};

export type WhatsAppConversationSummary = {
  waId: string;
  userId: number | null;
  displayName: string;
  lastSeenAt?: string | null;
  optedIn: boolean;
  sessionOpen: boolean;
  lastMessageId: number;
  lastDirection: "inbound" | "outbound";
  lastBody: string;
  lastDeliveryStatus: string | null;
  lastAt: string | null;
};

export type WhatsAppConversationContext = {
  waId: string;
  sessionOpen: boolean;
  userId: number | null;
  displayName: string;
  lastSeenAt?: string | null;
  optedIn: boolean;
};

export type WhatsAppSessionStatus = {
  waId: string | null;
  sessionOpen: boolean;
  optedIn: boolean;
};

export function getUserWhatsAppMessages(
  userId: number,
): Promise<WhatsAppThreadMessage[]> {
  return apiFetch<WhatsAppThreadMessage[]>(`/users/${userId}/whatsapp/messages`);
}

export function getUserWhatsAppSession(
  userId: number,
): Promise<WhatsAppSessionStatus> {
  return apiFetch<WhatsAppSessionStatus>(`/users/${userId}/whatsapp/session`);
}

export function sendUserWhatsAppMessage(
  userId: number,
  body: string,
): Promise<WhatsAppThreadMessage> {
  return apiFetch<WhatsAppThreadMessage>(`/users/${userId}/whatsapp/messages`, {
    method: "POST",
    body: JSON.stringify({ body }),
  });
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
