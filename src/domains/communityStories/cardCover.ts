import type { PostBlock } from "@/domains/media/types";

import type { CuratedStoryImage } from "./types";

export type CardCoverCandidate = {
  src: string;
  label: string;
};

export function coverImageCandidates(
  blocks: PostBlock[],
  images: CuratedStoryImage[],
): CardCoverCandidate[] {
  const rejected = new Set(
    images.filter((entry) => entry.rejected).map((entry) => entry.block.id),
  );
  const out: CardCoverCandidate[] = [];
  const seen = new Set<string>();
  for (const block of blocks) {
    if (block.type === "image" && block.src && !rejected.has(block.id)) {
      if (seen.has(block.src)) continue;
      seen.add(block.src);
      out.push({
        src: block.src,
        label: block.alt?.trim() || "Foto do relato",
      });
      continue;
    }
    if (block.type === "section" && block.src && !rejected.has(block.id)) {
      if (seen.has(block.src)) continue;
      seen.add(block.src);
      out.push({
        src: block.src,
        label: block.alt?.trim() || "Foto na seção",
      });
    }
  }
  return out;
}

/** Escolhe a capa ao salvar: uma foto vira capa automática; várias exigem escolha do curador. */
export function resolveCardCoverForSave(
  blocks: PostBlock[],
  images: CuratedStoryImage[],
  selected: string | null | undefined,
): string | null {
  const candidates = coverImageCandidates(blocks, images);
  if (candidates.length === 0) return null;
  const trimmed = selected?.trim() ?? "";
  if (trimmed && candidates.some((entry) => entry.src === trimmed)) {
    return trimmed;
  }
  if (candidates.length === 1) {
    return candidates[0]!.src;
  }
  return null;
}

export function isCardCoverInCandidates(
  cover: string | null | undefined,
  blocks: PostBlock[],
  images: CuratedStoryImage[],
): boolean {
  if (!cover?.trim()) return false;
  return coverImageCandidates(blocks, images).some((entry) => entry.src === cover);
}