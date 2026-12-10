import { z } from "zod";

const audienceSchema = z.object({
  roleKeys: z.array(z.string()),
  userIds: z.array(z.number()),
  boardMembers: z.boolean(),
  associateCategoryIds: z.array(z.number()),
});

export const documentPublishFieldsSchema = z.object({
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
});

export type DocumentPublishFormValues = z.infer<typeof documentPublishFieldsSchema>;

type DocumentPublishRefineOptions = {
  /** Item com participantes: a API notifica a lista do convite mesmo sem filtros extras. */
  skipAudienceRequirement?: boolean;
};

export function refineDocumentPublishFormValues(
  values: DocumentPublishFormValues,
  ctx: z.RefinementCtx,
  options?: DocumentPublishRefineOptions,
): void {
  if (values.requiresAwareness || values.requiresAttendance) {
    if (!values.sendNotification) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          "Ciência ou presença exige enviar notificação aos destinatários.",
        path: ["sendNotification"],
      });
    }
  }
  if (!values.sendNotification) {
    return;
  }
  if (options?.skipAudienceRequirement) {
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
}

export const documentPublishSchema = documentPublishFieldsSchema.superRefine(
  (values, ctx) => refineDocumentPublishFormValues(values, ctx),
);

/** API (`Instant.parse`) exige ISO com horário; o calendário de data envia só `yyyy-mm-dd`. */
export function awarenessDeadlineForApi(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (trimmed.includes("T")) return trimmed;
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return `${trimmed}T23:59:59.999Z`;
  }
  return trimmed;
}

export function toDocumentPublishPayload(
  values: DocumentPublishFormValues,
): DocumentPublishPayload {
  const userIds = values.userIds
    .map((id) => Number(id))
    .filter((id) => Number.isFinite(id) && id > 0);
  const associateCategoryIds = values.associateCategoryIds
    .map((id) => Number(id))
    .filter((id) => Number.isFinite(id) && id > 0);
  return {
    sendNotification: values.sendNotification,
    notificationTitle: values.notificationTitle.trim() || undefined,
    notificationBody: values.notificationBody.trim() || undefined,
    requiresAwareness: values.requiresAwareness,
    requiresAttendance: values.requiresAttendance,
    awarenessDeadline: awarenessDeadlineForApi(values.awarenessDeadline),
    audience: audienceSchema.parse({
      roleKeys: values.roleKeys,
      userIds,
      boardMembers: values.boardMembers,
      associateCategoryIds,
    }),
  };
}

export type DocumentPublishPayload = {
  sendNotification: boolean;
  notificationTitle?: string;
  notificationBody?: string;
  requiresAwareness: boolean;
  requiresAttendance: boolean;
  awarenessDeadline?: string;
  audience: z.infer<typeof audienceSchema>;
};