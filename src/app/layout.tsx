import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import localFont from "next/font/local";
import { getSiteUrl } from "@/config/environment";
import { AuthProvider } from "@/contexts/AuthContext";
import { PortalBrandingProvider } from "@/contexts/PortalBrandingContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { PORTAL_MANIFEST_SHORT_NAME } from "@/domains/homepage/branding";
import { RootShell } from "@/layouts/RootShell";
import {
  fetchPortalHomepageDocument,
  getPortalMetadataIcons,
} from "@/lib/portalBranding.server";
import { getPortalShareCoverPath } from "@/lib/portalShareCover.server";
import {
  buildOpenGraphImageUrl,
  SITE_DESCRIPTION,
  SITE_NAME,
} from "@/lib/shareMetadata";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

/** Self-hosted: Google Fonts 403 na rede local; next/font injeta family estável. */
const materialIcons = localFont({
  src: "./fonts/material-icons.woff2",
  variable: "--font-material-icons",
  display: "block",
  preload: true,
});

function facebookAppId(): string | undefined {
  const raw =
    process.env.NEXT_PUBLIC_FACEBOOK_APP_ID?.trim() ||
    process.env.FACEBOOK_APP_ID?.trim();
  return raw || undefined;
}

export async function generateMetadata(): Promise<Metadata> {
  const icons = await getPortalMetadataIcons();
  const siteUrl = getSiteUrl();
  const canonicalUrl = new URL("/", siteUrl).href;
  const shareCover = buildOpenGraphImageUrl(await getPortalShareCoverPath());
  const fbAppId = facebookAppId();
  return {
    metadataBase: siteUrl,
    title: {
      default: SITE_NAME,
      template: `%s · ${SITE_NAME}`,
    },
    description: SITE_DESCRIPTION,
    applicationName: PORTAL_MANIFEST_SHORT_NAME,
    icons,
    appleWebApp: {
      capable: true,
      title: PORTAL_MANIFEST_SHORT_NAME,
      statusBarStyle: "default",
    },
    alternates: {
      canonical: "/",
    },
    ...(fbAppId ? { facebook: { appId: fbAppId } } : {}),
    openGraph: {
      type: "website",
      locale: "pt_BR",
      siteName: SITE_NAME,
      title: SITE_NAME,
      description: SITE_DESCRIPTION,
      url: canonicalUrl,
      images: [{ url: shareCover, alt: SITE_NAME, width: 1200, height: 675 }],
    },
    twitter: {
      card: "summary_large_image",
      title: SITE_NAME,
      description: SITE_DESCRIPTION,
      images: [shareCover],
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#0b1c2c",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialHomepage = await fetchPortalHomepageDocument();

  return (
    <html
      lang="pt-BR"
      className={`h-full antialiased ${inter.variable} ${materialIcons.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <style
          dangerouslySetInnerHTML={{
            __html:
              'html.portal-intro-pending,html.portal-intro-pending body{background:#000}html.portal-intro-pending body{overflow:hidden}html.portal-intro-pending body::before{content:"";position:fixed;inset:0;z-index:1999;background:#000;pointer-events:none}',
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html:
              '(()=>{try{var p=location.pathname;if(p==="/"||p===""){var r=document.documentElement;r.classList.add("portal-intro-pending");r.style.background="#000"}}catch(e){}})()',
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <AuthProvider>
            <PortalBrandingProvider initialHomepage={initialHomepage}>
              <RootShell>{children}</RootShell>
            </PortalBrandingProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
