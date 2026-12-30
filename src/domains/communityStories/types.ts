import type { PostBlock } from "@/domains/media/types";

export const COMMUNITY_STORY_STATUSES = [
  "draft",
  "submitted",
  "in_curation",
  "awaiting_author",
  "revision_requested",
  "published",
  "rejected",
  "withdrawn",
] as const;

export type CommunityStoryStatus = (typeof COMMUNITY_STORY_STATUSES)[number];

export type CommunityStoryDisplayMode = "full" | "initials";

export interface CommunityStoryAuthorSnapshot {
  title: string;
  excerpt: string;
  body: string;
  displayMode: CommunityStoryDisplayMode;
  blocks?: PostBlock[];
  imageRightsAccepted?: boolean;
  editorialAccepted?: boolean;
}

export type CommunityStoryMediaReviewStatus = "included" | "rejected";

export interface CommunityStoryMediaReview {
  blockId: string;
  src: string;
  status: CommunityStoryMediaReviewStatus;
  reason?: string;
  alt?: string;
  size?: "small" | "medium" | "large";
}

export interface CommunityStoryCuratedSnapshot {
  title: string;
  excerpt: string;
  blocks?: PostBlock[];
  mediaReviews?: CommunityStoryMediaReview[];
  /** Foto escolhida pelo curador para o card (entre as incluídas na publicação). */
  cardCoverSrc?: string | null;
}

/** Foto na fila de curadoria (aceita ou rejeitada com motivo). */
export interface CuratedStoryImage {
  block: Extract<PostBlock, { type: "image" }>;
  rejected: boolean;
  rejectionReason: string;
}

export interface PublicCommunityStory {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  authorDisplayName: string;
  authorPhotoUrl?: string | null;
  coverUrl?: string | null;
  publishedAt?: string;
  blocks?: PostBlock[];
}

export interface CommunityStory {
  id: number;
  status: CommunityStoryStatus;
  authorUserId: number;
  authorName?: string;
  curatorUserId?: number | null;
  curatorName?: string | null;
  title: string;
  excerpt: string;
  slug?: string | null;
  authorSnapshot: CommunityStoryAuthorSnapshot;
  curatedSnapshot: CommunityStoryCuratedSnapshot;
  internalCuratorNote?: string | null;
  authorFeedback?: string | null;
  rejectionReason?: string | null;
  submittedAt?: string | null;
  publishedAt?: string | null;
  rejectedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  isOwner?: boolean;
  preview?: PublicCommunityStory;
}