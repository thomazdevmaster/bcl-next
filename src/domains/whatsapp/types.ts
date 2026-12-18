export type WhatsAppTestKind = "hello_world" | "text";

export type WhatsAppStatus = {
  enabled: boolean;
  dryRun: boolean;
  outboundConfigured: boolean;
  sendConfigured: boolean;
  verifyConfigured: boolean;
  signatureConfigured: boolean;
  phoneNumberIdSet: boolean;
  graphApiVersion: string;
  webhookUrl: string;
  localWebhookUrl: string;
  localhostBlocked: boolean;
  verifyToken: string;
};

export type WhatsAppWebhookEvent = {
  id: number;
  receivedAt: string | null;
  field: string | null;
  objectType: string | null;
  signatureValid: boolean;
  preview: string;
};

export type WhatsAppTestMessageResponse = {
  to: string;
  kind: WhatsAppTestKind | string;
  messageId: string | null;
  dryRun?: boolean;
};
