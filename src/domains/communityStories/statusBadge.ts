import {
  statusBadgeClass,
  type StatusBadgeTone,
} from "@/components/shared/statusBadgeTone";

import type { CommunityStoryStatus } from "./types";

const STATUS_TONE: Record<CommunityStoryStatus, StatusBadgeTone> = {
  draft: "muted",
  submitted: "sky",
  in_curation: "amber",
  awaiting_author: "violet",
  revision_requested: "orange",
  published: "emerald",
  rejected: "destructive",
  withdrawn: "muted",
};

export function communityStoryStatusBadgeClass(
  status: CommunityStoryStatus | string,
): string {
  const tone = STATUS_TONE[status as CommunityStoryStatus] ?? "muted";
  return statusBadgeClass(tone);
}