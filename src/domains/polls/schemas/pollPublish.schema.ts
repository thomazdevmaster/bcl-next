import { z } from "zod";

import {
  toDocumentPublishPayload,
  type DocumentPublishFormValues,
} from "@/domains/documents/schemas/documentPublish.schema";

export const pollPublishSchema = z
  .object({
    sendNotification: z.boolean(),
    notificationTitle: z.string().trim().max(120, "Título longo demais."),
    notificationBody: z.string().trim().max(5000, "Mensagem longa demais."),
    requiresAwareness: z.boolean(),
    requiresAttendance: z.boolean(),
    awarenessDeadline: z.string().trim(),
    roleKeys: z.array(z.string()),
    userIds: z.array(z.string()),
    boardMembers: z.boolean(),
    associateCategoryIds: z.array(z.string()),
  })
  .superRefine((values, ctx) => {
    if (!values.sendNotification) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "A publicação exige enviar notificação.",
        path: ["sendNotification"],
      });
      return;
    }
    const hasRoles = values.roleKeys.length > 0;
    const hasUsers = values.userIds.length > 0;
    const hasBoard = values.boardMembers;
    const hasCategories = values.associateCategoryIds.length > 0;
    if (!hasRoles && !hasUsers && !hasBoard && !hasCategories) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Escolha perfis, pessoas ou filtros para a distribuição.",
        path: ["roleKeys"],
      });
    }
  });

export type PollPublishFormValues = z.infer<typeof pollPublishSchema>;

export const pollPublishDefaultValues: PollPublishFormValues = {
  sendNotification: true,
  notificationTitle: "",
  notificationBody: "",
  requiresAwareness: false,
  requiresAttendance: false,
  awarenessDeadline: "",
  roleKeys: [],
  userIds: [],
  boardMembers: false,
  associateCategoryIds: [],
};

export function toPollPublishPayload(values: PollPublishFormValues) {
  const documentPayload = toDocumentPublishPayload(
    values as DocumentPublishFormValues,
  );
  return {
    sendNotification: true,
    notificationTitle: documentPayload.notificationTitle,
    notificationBody: documentPayload.notificationBody,
    audience: documentPayload.audience,
  };
}