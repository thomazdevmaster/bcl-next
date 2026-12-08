import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { getSiteUrl } from "@/config/environment";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { RootShell } from "@/layouts/RootShell";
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

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: {
    default: SITE_NAME,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`h-full antialiased ${inter.variable}`}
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
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Icons&display=block"
        />
        <link rel="manifest" href="/manifest.webmanifest" />
        <meta name="theme-color" content="#0f172a" />
        <link rel="apple-touch-icon" href="/imgs/avatar-default.svg" />
      </head>
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <AuthProvider>
            <RootShell>{children}</RootShell>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
