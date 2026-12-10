import { z } from "zod";

import type { DocumentAudienceRequest } from "@/domains/documents/api";

import type { PollEventAudienceSnapshot } from "../eventTypes";

export const pollEventAudienceSchema = z
  .object({
    roleKeys: z.array(z.string()),
    userIds: z.array(z.string()),
    boardMembers: z.boolean(),
    associateCategoryIds: z.array(z.string()),
  })
  .superRefine((values, ctx) => {
    const hasRoles = values.roleKeys.length > 0;
    const hasUsers = values.userIds.length > 0;
    const hasBoard = values.boardMembers;
    const hasCategories = values.associateCategoryIds.length > 0;
    if (!hasRoles && !hasUsers && !hasBoard && !hasCategories) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Escolha perfis, pessoas ou filtros para a audiência.",
        path: ["roleKeys"],
      });
    }
  });

export type PollEventAudienceFormValues = z.infer<typeof pollEventAudienceSchema>;

export const pollEventAudienceDefaultValues: PollEventAudienceFormValues = {
  roleKeys: [],
  userIds: [],
  boardMembers: false,
  associateCategoryIds: [],
};

export function pollEventAudienceFromSnapshot(
  snapshot?: PollEventAudienceSnapshot | null,
): PollEventAudienceFormValues {
  if (!snapshot) {
    return pollEventAudienceDefaultValues;
  }
  return {
    roleKeys: snapshot.roleKeys ?? [],
    userIds: (snapshot.userIds ?? []).map((id) => String(id)),
    boardMembers: snapshot.boardMembers ?? false,
    associateCategoryIds: (snapshot.associateCategoryIds ?? []).map((id) =>
      String(id),
    ),
  };
}

export function toPollEventAudienceRequest(
  values: PollEventAudienceFormValues,
): DocumentAudienceRequest {
  const userIds = values.userIds
    .map((id) => Number(id))
    .filter((id) => Number.isFinite(id) && id > 0);
  const associateCategoryIds = values.associateCategoryIds
    .map((id) => Number(id))
    .filter((id) => Number.isFinite(id) && id > 0);
  return {
    roleKeys: values.roleKeys,
    userIds,
    boardMembers: values.boardMembers,
    associateCategoryIds,
  };
}