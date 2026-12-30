import type { PostBlock } from "@/domains/media/types";

import type { CuratedStoryImage } from "./types";

export type CuratorFormFields = {
  title: string;
  excerpt: string;
  note: string;
  cardCoverSrc: string | null;
  curatedBlocks: PostBlock[];
  curatedImages: CuratedStoryImage[];
};

export function serializeCuratorFormState(fields: CuratorFormFields): string {
  return JSON.stringify({
    title: fields.title.trim(),
    excerpt: fields.excerpt.trim(),
    note: fields.note.trim(),
    cardCoverSrc: fields.cardCoverSrc?.trim() ?? "",
    curatedBlocks: fields.curatedBlocks,
    curatedImages: fields.curatedImages.map((entry) => ({
      id: entry.block.id,
      src: entry.block.src,
      rejected: entry.rejected,
      rejectionReason: entry.rejectionReason.trim(),
    })),
  });
}