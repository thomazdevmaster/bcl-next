import type { Metadata } from "next";

import { getPortalShareCoverPath } from "@/lib/portalShareCover.server";
import { buildShareMetadata } from "@/lib/shareMetadata";

type SharePageInput = {
  title: string;
  description?: string | null;
  /** Capa própria da rota; se informada, não usa a capa do portal. */
  imageUrl?: string | null;
  path?: string;
  type?: "website" | "article";
};

/** Metadados sociais com fallback na capa publicada da home (salvo `imageUrl` explícita). */
export async function buildShareMetadataForPage(
  input: SharePageInput,
): Promise<Metadata> {
  const fallbackShareImage = await getPortalShareCoverPath();
  return buildShareMetadata({
    ...input,
    fallbackShareImage,
  });
}