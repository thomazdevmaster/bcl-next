import type { CommunityStoryStatus } from "./types";

export function canAnalyzeCommunityStory(status: CommunityStoryStatus): boolean {
  return (
    status === "submitted" ||
    status === "in_curation" ||
    status === "revision_requested"
  );
}

export function canViewCommunityStoryInGestao(status: CommunityStoryStatus): boolean {
  return status === "published" || status === "revision_requested";
}

export function canDeleteCommunityStory(
  status: CommunityStoryStatus,
  isAdmin: boolean,
): boolean {
  return isAdmin || status === "rejected";
}