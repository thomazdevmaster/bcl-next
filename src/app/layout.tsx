import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import localFont from "next/font/local";
import { getSiteUrl } from "@/config/environment";
import { AuthProvider } from "@/contexts/AuthContext";
import { PortalBrandingProvider } from "@/contexts/PortalBrandingContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { PORTAL_MANIFEST_SHORT_NAME } from "@/domains/homepage/branding";
import { RootShell } from "@/layouts/RootShell";
import { getPortalMetadataIcons } from "@/lib/portalBranding.server";
import {
  DEFAULT_SHARE_IMAGE,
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

export async function generateMetadata(): Promise<Metadata> {
  const icons = await getPortalMetadataIcons();
  return {
    metadataBase: getSiteUrl(),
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
    openGraph: {
      type: "website",
      locale: "pt_BR",
      siteName: SITE_NAME,
      title: SITE_NAME,
      description: SITE_DESCRIPTION,
      images: [{ url: DEFAULT_SHARE_IMAGE, alt: SITE_NAME }],
    },
    twitter: {
      card: "summary_large_image",
      title: SITE_NAME,
      description: SITE_DESCRIPTION,
      images: [DEFAULT_SHARE_IMAGE],
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#0b1c2c",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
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
            <PortalBrandingProvider>
              <RootShell>{children}</RootShell>
            </PortalBrandingProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
