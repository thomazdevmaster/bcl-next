import { listAssociateCategories } from "@/domains/associates/api";
import {
  pollEventAudienceDefaultValues,
  pollEventAudienceFromSnapshot,
  type PollEventAudienceFormValues,
} from "@/domains/polls/schemas/pollEventAudience.schema";

import type { InternalAgendaItemDetail } from "./types";

function snapshotHasAudience(
  snapshot: InternalAgendaItemDetail["participantAudience"],
): boolean {
  if (!snapshot || typeof snapshot !== "object") return false;
  const roles = Array.isArray(snapshot.roleKeys) ? snapshot.roleKeys.length : 0;
  const users = Array.isArray(snapshot.userIds) ? snapshot.userIds.length : 0;
  const categories = Array.isArray(snapshot.associateCategoryIds)
    ? snapshot.associateCategoryIds.length
    : 0;
  const board = Boolean(snapshot.boardMembers);
  return roles > 0 || users > 0 || categories > 0 || board;
}

export async function resolveParticipantsAudienceDefaults(
  item: InternalAgendaItemDetail,
): Promise<PollEventAudienceFormValues> {
  if (item.participantCount > 0 || snapshotHasAudience(item.participantAudience)) {
    return pollEventAudienceFromSnapshot(
      item.participantAudience as Parameters<
        typeof pollEventAudienceFromSnapshot
      >[0],
    );
  }
  if (item.visibility === "public") {
    const categories = await listAssociateCategories();
    return {
      ...pollEventAudienceDefaultValues,
      associateCategoryIds: categories
        .filter((row) => row.active)
        .map((row) => String(row.id)),
    };
  }
  return { ...pollEventAudienceDefaultValues };
}