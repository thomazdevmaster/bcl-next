import { z } from "zod";

import { awarenessDeadlineForApi } from "./documentPublish.schema";

export const resendDocumentNotificationSchema = z
  .object({
    awarenessDeadline: z.string().trim(),
  })
  .superRefine((values, ctx) => {
    if (!values.awarenessDeadline) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Informe o novo prazo de ciência.",
        path: ["awarenessDeadline"],
      });
    }
  });

export type ResendDocumentNotificationFormValues = z.infer<
  typeof resendDocumentNotificationSchema
>;

export function resendDocumentNotificationPayload(
  values: ResendDocumentNotificationFormValues,
  requiresAwareness: boolean,
): { awarenessDeadline?: string } {
  if (!requiresAwareness) {
    return {};
  }
  const normalized = awarenessDeadlineForApi(values.awarenessDeadline);
  return normalized ? { awarenessDeadline: normalized } : {};
}