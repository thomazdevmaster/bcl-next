import {
  DEFAULT_PORTAL_COVER_PATH,
  defaultPortalBranding,
  portalBrandingRevision,
  resolvePortalCoverUrlPublic,
} from "@/domains/homepage/branding";
import { fetchPortalHomepageDocument } from "@/lib/portalBranding.server";
import { portalImageSrc } from "@/lib/portalImageSrc";
import { DEFAULT_SHARE_IMAGE, resolveShareImageUrl } from "@/lib/shareMetadata";

/**
 * Capa para preview social (WhatsApp, etc.) quando a rota não define imagem própria.
 * Não confundir com PWA/manifest — isto alimenta `og:image` / Twitter card.
 */
export async function getPortalShareCoverPath(): Promise<string> {
  try {
    const document = await fetchPortalHomepageDocument();
    const branding = document?.branding ?? defaultPortalBranding();
    const resolved = portalImageSrc(
      resolvePortalCoverUrlPublic(branding),
      portalBrandingRevision(branding),
    );
    return resolveShareImageUrl(resolved || DEFAULT_PORTAL_COVER_PATH);
  } catch {
    return DEFAULT_SHARE_IMAGE;
  }
}