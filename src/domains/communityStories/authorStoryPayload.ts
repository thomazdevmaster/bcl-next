import type { StoryDraftSaveValues } from "@/domains/communityStories/schemas/storyDraft.schema";
import type { PostBlock } from "@/domains/media/types";

export function authorPhotoBlocks(
  sources: { src: string; alt?: string }[],
  titleFallback: string,
): PostBlock[] {
  return sources.map((entry, index) => ({
    id: `photo-${index}`,
    type: "image" as const,
    src: entry.src,
    alt: entry.alt?.trim() || titleFallback,
    caption: "",
    size: "medium" as const,
  }));
}

export function authorStoryRequestBody(
  values: StoryDraftSaveValues,
  photoSources: { src: string; alt?: string }[],
): Record<string, unknown> {
  return {
    ...values,
    blocks: authorPhotoBlocks(photoSources, values.title),
  };
}

export function authorStoryHasContent(
  body: string,
  photoCount: number,
): boolean {
  return Boolean(body.trim()) || photoCount > 0;
}