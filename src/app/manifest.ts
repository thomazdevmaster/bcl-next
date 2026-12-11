import type { MetadataRoute } from "next";

import { getPortalWebManifest } from "@/lib/portalBranding.server";

export const revalidate = 300;

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  return getPortalWebManifest();
}