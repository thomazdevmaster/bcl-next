import { z } from "zod";

export const pollEventNotificationPublishSchema = z.object({
  sendNotification: z
    .boolean()
    .refine((value) => value, "A publicação exige enviar notificação."),
  notificationTitle: z
    .string()
    .trim()
    .min(1, "Informe o título da notificação.")
    .max(120, "Título longo demais."),
  notificationBody: z
    .string()
    .trim()
    .min(1, "Informe a mensagem da notificação.")
    .max(5000, "Mensagem longa demais."),
});

export type PollEventNotificationPublishValues = z.infer<
  typeof pollEventNotificationPublishSchema
>;

export const pollEventNotificationPublishDefaults: PollEventNotificationPublishValues =
  {
    sendNotification: true,
    notificationTitle: "",
    notificationBody: "",
  };