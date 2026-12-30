import { readBlocks } from "@/domains/media/blocks";

import type {
  CommunityStoryAuthorSnapshot,
  CommunityStoryCuratedSnapshot,
  CommunityStoryMediaReview,
} from "./types";

export type AuthorStoryPhotoRow = {
  src: string;
  alt: string;
  rejected: boolean;
  rejectionReason: string;
};

const REJECTED_PHOTOS_HEADER = "Fotos rejeitadas na curadoria:";
const REJECTED_LINE =
  /^\d+\.\s*Foto\s*«([^»]*)»\s*:\s*(.+)$/;

/** Chave estável para casar URLs absolutas, relativas e proxy do portal. */
export function communityStoryMediaSrcKey(src: string): string {
  const trimmed = src.trim();
  if (!trimmed) return "";
  try {
    const pathname =
      trimmed.startsWith("http://") || trimmed.startsWith("https://")
        ? new URL(trimmed).pathname
        : trimmed.split("?")[0] ?? trimmed;
    const marker = "/files/";
    const idx = pathname.indexOf(marker);
    if (idx >= 0) return pathname.slice(idx);
    if (pathname.startsWith("/share-files/")) {
      return `/files/${pathname.slice("/share-files/".length)}`;
    }
    return pathname;
  } catch {
    return trimmed;
  }
}

export function parseRejectedLinesFromFeedback(
  feedback: string | null | undefined,
): Array<{ label: string; reason: string }> {
  const trimmed = feedback?.trim();
  if (!trimmed || !trimmed.includes(REJECTED_PHOTOS_HEADER)) return [];
  const afterHeader = trimmed.slice(trimmed.indexOf(REJECTED_PHOTOS_HEADER));
  const body = afterHeader.slice(REJECTED_PHOTOS_HEADER.length).trimStart();
  const cutAt = body.search(/\n\n+/);
  const section = cutAt === -1 ? body : body.slice(0, cutAt);
  const lines: Array<{ label: string; reason: string }> = [];
  for (const line of section.split("\n")) {
    const match = line.trim().match(REJECTED_LINE);
    if (match?.[1] != null && match[2] != null) {
      lines.push({ label: match[1].trim(), reason: match[2].trim() });
    }
  }
  return lines;
}

function findReviewForBlock(
  block: PostBlockImage,
  byBlockId: Map<string, CommunityStoryMediaReview>,
  bySrc: Map<string, CommunityStoryMediaReview>,
): CommunityStoryMediaReview | undefined {
  return (
    byBlockId.get(block.id) ??
    bySrc.get(communityStoryMediaSrcKey(block.src)) ??
    bySrc.get(block.src)
  );
}

type PostBlockImage = { id: string; src: string; alt: string };

function matchFeedbackRejection(
  block: PostBlockImage,
  index: number,
  feedbackLines: Array<{ label: string; reason: string }>,
): string | null {
  if (feedbackLines.length === 0) return null;
  const byOrder = feedbackLines[index];
  if (byOrder) return byOrder.reason;
  const byLabel = feedbackLines.find(
    (line) => line.label === block.alt || line.label === block.id,
  );
  return byLabel?.reason ?? null;
}

export function authorStoryPhotosForEdit(
  author: CommunityStoryAuthorSnapshot,
  curated?: CommunityStoryCuratedSnapshot | null,
  authorFeedback?: string | null,
): AuthorStoryPhotoRow[] {
  const blocks = readBlocks({ body: author.body, blocks: author.blocks });
  const images = blocks.filter(
    (block): block is Extract<typeof blocks[number], { type: "image" }> =>
      block.type === "image" && Boolean(block.src),
  );

  const reviews = curated?.mediaReviews ?? [];
  const byBlockId = new Map<string, CommunityStoryMediaReview>();
  const bySrc = new Map<string, CommunityStoryMediaReview>();
  for (const review of reviews) {
    byBlockId.set(review.blockId, review);
    bySrc.set(communityStoryMediaSrcKey(review.src), review);
    bySrc.set(review.src, review);
  }

  const feedbackLines = parseRejectedLinesFromFeedback(authorFeedback);
  const matchedReviewKeys = new Set<string>();
  const rows: AuthorStoryPhotoRow[] = images.map((block, index) => {
    const review = findReviewForBlock(block, byBlockId, bySrc);
    if (review) {
      matchedReviewKeys.add(review.blockId);
      matchedReviewKeys.add(communityStoryMediaSrcKey(review.src));
    }
    const fromReview =
      review?.status === "rejected" ? review.reason?.trim() ?? "" : "";
    const fromFeedback =
      fromReview || matchFeedbackRejection(block, index, feedbackLines);
    const rejected = Boolean(fromReview || fromFeedback);
    return {
      src: block.src,
      alt: block.alt || "Foto do relato",
      rejected,
      rejectionReason: fromReview || fromFeedback || "",
    };
  });

  for (const review of reviews) {
    if (review.status !== "rejected") continue;
    if (
      matchedReviewKeys.has(review.blockId) ||
      matchedReviewKeys.has(communityStoryMediaSrcKey(review.src))
    ) {
      continue;
    }
    rows.push({
      src: review.src,
      alt: review.alt || review.blockId || "Foto do relato",
      rejected: true,
      rejectionReason: review.reason?.trim() ?? "",
    });
  }

  return rows;
}

/** Separa lista automática de fotos rejeitadas do texto livre da curadoria. */
export function parseAuthorCorrectionFeedback(feedback: string | null | undefined): {
  generalMessage: string | null;
  autoPhotoListInText: boolean;
} {
  const trimmed = feedback?.trim();
  if (!trimmed) {
    return { generalMessage: null, autoPhotoListInText: false };
  }
  if (!trimmed.startsWith(REJECTED_PHOTOS_HEADER)) {
    return { generalMessage: trimmed, autoPhotoListInText: false };
  }
  const remainder = trimmed.slice(REJECTED_PHOTOS_HEADER.length).trimStart();
  const splitIndex = remainder.search(/\n\n+/);
  const generalMessage =
    splitIndex === -1
      ? null
      : remainder.slice(splitIndex).replace(/^\n+/, "").trim() || null;
  return { generalMessage, autoPhotoListInText: true };
}

export function hasRejectedPhotoReviews(
  curated?: CommunityStoryCuratedSnapshot | null,
  authorFeedback?: string | null,
): boolean {
  if (
    curated?.mediaReviews?.some(
      (review) => review.status === "rejected" && review.reason?.trim(),
    )
  ) {
    return true;
  }
  return parseRejectedLinesFromFeedback(authorFeedback).length > 0;
}