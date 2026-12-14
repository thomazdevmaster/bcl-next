import { readFile } from "node:fs/promises";
import path from "node:path";

import { getSiteUrl } from "@/config/environment";
import { publishedIconsOrFallback } from "@/lib/portalBranding";
import { getPortalBrandingPublished } from "@/lib/portalBranding.server";

async function loadStaticFaviconPng(): Promise<Uint8Array> {
  const file = path.join(process.cwd(), "public/icons/favicon.png");
  const buffer = await readFile(file);
  return new Uint8Array(buffer);
}

async function fetchPublishedImage(
  url: string,
): Promise<Uint8Array | null> {
  try {
    const target = url.startsWith("http")
      ? url
      : new URL(url, getSiteUrl()).href;
    const response = await fetch(target, {
      next: { revalidate: 300 },
    });
    if (!response.ok) return null;
    return new Uint8Array(await response.arrayBuffer());
  } catch {
    return null;
  }
}

export async function loadPortalFaviconPng(): Promise<Uint8Array> {
  const published = await getPortalBrandingPublished();
  const icons = publishedIconsOrFallback(published);
  const remote = await fetchPublishedImage(icons.faviconPng);
  if (remote) return remote;
  return loadStaticFaviconPng();
}

export async function loadPortalAppleTouchPng(): Promise<Uint8Array> {
  const published = await getPortalBrandingPublished();
  const icons = publishedIconsOrFallback(published);
  const remote = await fetchPublishedImage(icons.appleTouch);
  if (remote) return remote;
  const file = path.join(process.cwd(), "public/icons/apple-touch-icon.png");
  const buffer = await readFile(file);
  return new Uint8Array(buffer);
}

export async function portalFaviconRevision(): Promise<number> {
  const published = await getPortalBrandingPublished();
  return published?.revision ?? 0;
}

export function portalIconCacheTag(revision: number): string {
  return revision > 0 ? `?bcl=${revision}` : "";
}