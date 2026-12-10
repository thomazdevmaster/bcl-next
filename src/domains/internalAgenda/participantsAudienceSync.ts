import type { PollEventAudienceFormValues } from "@/domains/polls/schemas/pollEventAudience.schema";

export function audienceHasSelection(
  values: Pick<
    PollEventAudienceFormValues,
  "roleKeys" | "userIds" | "boardMembers" | "associateCategoryIds"
  >,
): boolean {
  return (
    values.roleKeys.length > 0 ||
    values.userIds.length > 0 ||
    values.boardMembers ||
    values.associateCategoryIds.length > 0
  );
}

export function audienceSyncKey(
  values: Pick<
    PollEventAudienceFormValues,
    "roleKeys" | "userIds" | "boardMembers" | "associateCategoryIds"
  >,
): string {
  return JSON.stringify({
    roleKeys: [...values.roleKeys].sort(),
    userIds: [...values.userIds].sort(),
    boardMembers: values.boardMembers,
    associateCategoryIds: [...values.associateCategoryIds].sort(),
  });
}

export const emptyAudienceRequest = {
  roleKeys: [] as string[],
  userIds: [] as number[],
  boardMembers: false,
  associateCategoryIds: [] as number[],
};