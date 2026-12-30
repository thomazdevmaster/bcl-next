import { communityStoryStatusBadgeClass } from "@/domains/communityStories/statusBadge";
import { gestaoCommunityStoryStatusLabel } from "@/domains/communityStories/statusLabels";
import type { CommunityStoryStatus } from "@/domains/communityStories/types";

export function CommunityStoryStatusBadge({
  status,
}: {
  status: CommunityStoryStatus | string;
}) {
  const key = status as CommunityStoryStatus;
  const label = gestaoCommunityStoryStatusLabel(key);
  return (
    <span className={communityStoryStatusBadgeClass(key)}>{label}</span>
  );
}