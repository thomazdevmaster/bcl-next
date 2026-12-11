import {
  loadPortalFaviconPng,
  portalFaviconRevision,
} from "@/lib/portalFavicon.server";

export const revalidate = 300;

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default async function Icon() {
  const bytes = await loadPortalFaviconPng();
  const revision = await portalFaviconRevision();
  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": `public, max-age=300, stale-while-revalidate=600`,
      "X-Bcl-Branding-Revision": String(revision),
    },
  });
}