import type { MetadataRoute } from "next";

import { getPortalWebManifest } from "@/lib/portalBranding.server";

/** Evita manifest “congelado” no build com ícones padrão antes da API publicar. */
export const dynamic = "force-dynamic";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  return getPortalWebManifest();
}