import { apiFetch } from "@/lib/api";

export type WhatsAppOptInStatus = {
  optedIn: boolean;
  optedInAt: string | null;
  phone: string | null;
  waId: string | null;
};

export function getWhatsAppOptInStatus(): Promise<WhatsAppOptInStatus> {
  return apiFetch<WhatsAppOptInStatus>("/auth/me/whatsapp-opt-in");
}

export function updateWhatsAppOptIn(input: {
  enabled: boolean;
  phone?: string;
}): Promise<WhatsAppOptInStatus> {
  return apiFetch<WhatsAppOptInStatus>("/auth/me/whatsapp-opt-in", {
    method: "PUT",
    body: JSON.stringify({
      enabled: input.enabled,
      phone: input.phone ?? "",
    }),
  });
}