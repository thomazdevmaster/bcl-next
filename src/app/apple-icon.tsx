import {
  loadPortalAppleTouchPng,
  portalFaviconRevision,
} from "@/lib/portalFavicon.server";

export const revalidate = 300;

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default async function AppleIcon() {
  const bytes = await loadPortalAppleTouchPng();
  const revision = await portalFaviconRevision();
  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": `public, max-age=300, stale-while-revalidate=600`,
      "X-Bcl-Branding-Revision": String(revision),
    },
  });
}