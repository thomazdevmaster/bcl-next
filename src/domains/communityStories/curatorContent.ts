import { readBlocks } from "@/domains/media/blocks";
import { plainTextFromHtml, sanitizeRichText } from "@/domains/media/richText";
import type { PostBlock } from "@/domains/media/types";

import type {
  CommunityStoryMediaReview,
  CommunityStoryCuratedSnapshot,
  CuratedStoryImage,
} from "./types";

export type StorySnapshotInput = {
  body?: string;
  blocks?: PostBlock[];
};

/** Garante texto do autor visível mesmo quando só há blocos de imagem no JSON. */
export function resolveSnapshotBlocks(snapshot: StorySnapshotInput): PostBlock[] {
  const body = snapshot.body ?? "";
  const blocks = readBlocks({ body, blocks: snapshot.blocks });
  const hasText = blocks.some(
    (block) => block.type === "text" && plainTextFromHtml(block.text).trim(),
  );
  if (!hasText && body.trim()) {
    return [{ id: "story-text", type: "text", text: body.trim() }, ...blocks];
  }
  return blocks;
}

export function extractEditableText(blocks: PostBlock[]): string {
  return blocks
    .filter((block): block is Extract<PostBlock, { type: "text" }> => block.type === "text")
    .map((block) => block.text)
    .join("\n\n");
}

export function mediaBlocks(blocks: PostBlock[]): PostBlock[] {
  return blocks.filter(
    (block) =>
      block.type === "image" ||
      block.type === "album" ||
      block.type === "section" ||
      block.type === "video" ||
      block.type === "audio",
  );
}

function imageBlocksOnly(blocks: PostBlock[]): Extract<PostBlock, { type: "image" }>[] {
  return blocks.filter(
    (block): block is Extract<PostBlock, { type: "image" }> => block.type === "image",
  );
}

function reviewToImage(
  review: CommunityStoryMediaReview,
  fallback?: Extract<PostBlock, { type: "image" }>,
): CuratedStoryImage {
  const block: Extract<PostBlock, { type: "image" }> = fallback ?? {
    id: review.blockId,
    type: "image",
    src: review.src,
    alt: review.alt ?? "",
    caption: "",
    size: review.size ?? "medium",
  };
  return {
    block: { ...block, src: review.src || block.src },
    rejected: review.status === "rejected",
    rejectionReason: review.reason?.trim() ?? "",
  };
}

export function initialCuratedImages(
  author: StorySnapshotInput,
  curated?: CommunityStoryCuratedSnapshot | null,
): CuratedStoryImage[] {
  const authorImages = imageBlocksOnly(resolveSnapshotBlocks(author));
  const byId = new Map(authorImages.map((block) => [block.id, block]));
  const bySrc = new Map(authorImages.map((block) => [block.src, block]));

  if (curated?.mediaReviews?.length) {
    return curated.mediaReviews.map((review) =>
      reviewToImage(
        review,
        byId.get(review.blockId) ?? bySrc.get(review.src),
      ),
    );
  }

  const authorOnly = imageBlocksOnly(resolveSnapshotBlocks(author));
  const curatedBlocks =
    curated?.blocks?.length
      ? imageBlocksOnly(resolveSnapshotBlocks({ body: "", blocks: curated.blocks }))
      : [];
  const sourceBlocks = curatedBlocks.length > 0 ? curatedBlocks : authorOnly;
  return sourceBlocks.map((block) => ({
    block,
    rejected: false,
    rejectionReason: "",
  }));
}

/** Blocos para publicação: id de imagem/seção com foto rejeitada some do fluxo. */
export function filterPublishableBlocks(
  blocks: PostBlock[],
  rejectedIds: Set<string>,
): PostBlock[] {
  const out: PostBlock[] = [];
  for (const block of blocks) {
    if (block.type === "image") {
      if (rejectedIds.has(block.id) || !block.src) continue;
      out.push(block);
      continue;
    }
    if (block.type === "section") {
      const trimmedText = sanitizeRichText(block.text ?? "");
      const src = rejectedIds.has(block.id) ? "" : block.src;
      if (!src && !plainTextFromHtml(trimmedText).trim()) continue;
      out.push({
        ...block,
        text: trimmedText,
        src,
      });
      continue;
    }
    if (block.type === "text") {
      const text = sanitizeRichText(block.text);
      if (!plainTextFromHtml(text).trim()) continue;
      out.push({ ...block, text });
      continue;
    }
    out.push(block);
  }
  return out;
}

export function mediaReviewsFromCuratedImages(
  images: CuratedStoryImage[],
): CommunityStoryMediaReview[] {
  return images.map((entry) => ({
    blockId: entry.block.id,
    src: entry.block.src,
    alt: entry.block.alt,
    size: entry.block.size,
    status: entry.rejected ? "rejected" : "included",
    reason: entry.rejected ? entry.rejectionReason.trim() || undefined : undefined,
  }));
}

export function syncImageReviewsWithBlocks(
  blocks: PostBlock[],
  reviews: CuratedStoryImage[],
): CuratedStoryImage[] {
  const byId = new Map(reviews.map((entry) => [entry.block.id, entry]));
  const bySrc = new Map(reviews.map((entry) => [entry.block.src, entry]));
  const merged = reviews.slice();
  for (const block of blocks) {
    if (block.type === "image") {
      if (byId.has(block.id)) {
        const index = merged.findIndex((entry) => entry.block.id === block.id);
        if (index >= 0) {
          merged[index] = {
            ...merged[index]!,
            block: { ...block },
          };
        }
        continue;
      }
      const fromSrc = bySrc.get(block.src);
      merged.push(
        fromSrc
          ? { ...fromSrc, block: { ...block, id: fromSrc.block.id } }
          : { block, rejected: false, rejectionReason: "" },
      );
      continue;
    }
    if (block.type === "section" && block.src) {
      const pseudo: Extract<PostBlock, { type: "image" }> = {
        id: block.id,
        type: "image",
        src: block.src,
        alt: block.alt,
        caption: block.caption,
        size: block.size,
      };
      if (byId.has(block.id)) {
        const index = merged.findIndex((entry) => entry.block.id === block.id);
        if (index >= 0) {
          merged[index] = { ...merged[index]!, block: pseudo };
        }
        continue;
      }
      merged.push({ block: pseudo, rejected: false, rejectionReason: "" });
    }
  }
  return merged;
}

export function composeCuratedSnapshotContent(
  blocks: PostBlock[],
  images: CuratedStoryImage[],
): { blocks: PostBlock[]; mediaReviews: CommunityStoryMediaReview[] } {
  const mediaReviews = mediaReviewsFromCuratedImages(images);
  const rejected = new Set(
    images.filter((entry) => entry.rejected).map((entry) => entry.block.id),
  );
  const publishable = filterPublishableBlocks(blocks, rejected);
  return { blocks: publishable, mediaReviews };
}

export function initialCuratedFromStory(
  author: StorySnapshotInput,
  curated?: CommunityStoryCuratedSnapshot | null,
): { blocks: PostBlock[]; images: CuratedStoryImage[] } {
  const hasCuratedBlocks =
    Array.isArray(curated?.blocks) && curated.blocks.length > 0;
  const blocks = hasCuratedBlocks
    ? resolveSnapshotBlocks({ body: "", blocks: curated!.blocks })
    : resolveSnapshotBlocks(author);
  const images = syncImageReviewsWithBlocks(
    blocks,
    initialCuratedImages(author, curated),
  );
  return { blocks, images };
}

export function formatRejectedImagesMessage(images: CuratedStoryImage[]): string {
  const rejected = images.filter(
    (entry) => entry.rejected && entry.rejectionReason.trim(),
  );
  if (rejected.length === 0) return "";
  const lines = rejected.map(
    (entry, index) =>
      `${index + 1}. Foto «${entry.block.alt || entry.block.id}»: ${entry.rejectionReason.trim()}`,
  );
  return `Fotos rejeitadas na curadoria:\n${lines.join("\n")}`;
}

/** Fotos do autor ainda fora da diagramação (para inserir na estrutura). */
export function availableAuthorPhotosForLayout(
  blocks: PostBlock[],
  images: CuratedStoryImage[],
): CuratedStoryImage[] {
  const usedSrc = new Set<string>();
  for (const block of blocks) {
    if (block.type === "image" && block.src) usedSrc.add(block.src);
    if (block.type === "section" && block.src) usedSrc.add(block.src);
  }
  return images.filter(
    (entry) => entry.block.src && !entry.rejected && !usedSrc.has(entry.block.src),
  );
}

/** @deprecated use composeCuratedSnapshotContent */
export function composeCuratedBlocks(
  textHtml: string,
  media: PostBlock[],
): PostBlock[] {
  const images = media
    .filter((block): block is Extract<PostBlock, { type: "image" }> => block.type === "image")
    .map((block) => ({ block, rejected: false, rejectionReason: "" }));
  const blocks: PostBlock[] = [];
  const trimmed = textHtml.trim();
  if (trimmed) {
    blocks.push({
      id: "curated-text",
      type: "text",
      text: sanitizeRichText(trimmed),
    });
  }
  blocks.push(...media.filter((block) => block.type === "image"));
  return composeCuratedSnapshotContent(blocks, images).blocks;
}