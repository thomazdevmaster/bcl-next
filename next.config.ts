import type { NextConfig } from "next";

import { LEGACY_ROUTE_REDIRECTS } from "./src/core/navigation/legacyRouteRedirects";
import { allowsLocalApiImages, apiFileImagePatterns } from "./src/core/config/apiFileImagePatterns";

const nextConfig: NextConfig = {
  // Standalone é para imagem Docker. A Vercel define VERCEL=1 e usa o próprio output.
  ...(process.env.VERCEL ? {} : { output: "standalone" as const }),
  images: {
    remotePatterns: apiFileImagePatterns(process.env.NEXT_PUBLIC_API_URL),
    dangerouslyAllowLocalIP: allowsLocalApiImages(process.env.NEXT_PUBLIC_API_URL),
    // Next 16: query em src local exige padrão; capa publicada usa ?bcl= em /share-files/.
    localPatterns: [
      { pathname: "/share-files/**" },
      { pathname: "/imgs/**", search: "" },
      { pathname: "/assets/**", search: "" },
      { pathname: "/branding/**", search: "" },
    ],
  },
  // Sem isso o Next bloqueia /_next/* quando o celular acessa o dev server
  // pelo IP da rede local, o React não hidrata e os onClick não respondem.
  allowedDevOrigins: ["192.168.0.*", "192.168.*.*", "10.*.*.*"],
  // Arquivo lido em runtime pela página do PDF do livro.
  outputFileTracingIncludes: {
    "/historia/livro": ["./src/assets/**/*.pdf"],
  },
  // Pacotes CommonJS / browser-only usados só no cliente (modo estudo).
  serverExternalPackages: [
    "@music-i18n/musicxml-player",
    "opensheetmusicdisplay",
  ],
  async redirects() {
    return [...LEGACY_ROUTE_REDIRECTS];
  },
  async rewrites() {
    const raw =
      process.env.NEXT_PUBLIC_API_URL?.trim() ||
      (process.env.VERCEL || process.env.NODE_ENV === "production"
        ? "https://api.bandacarmelitana.org"
        : "http://127.0.0.1:8080");
    let apiOrigin = raw.replace(/\/$/, "");
    try {
      const url = new URL(raw);
      if (url.hostname === "localhost") url.hostname = "127.0.0.1";
      apiOrigin = url.href.replace(/\/$/, "");
    } catch {
      /* mantém raw */
    }

    // Same-origin para capas no WhatsApp/Facebook (og:image no host do portal).
    const rules = [
      {
        source: "/favicon.ico",
        destination: "/icon",
      },
      {
        source: "/share-files/:path*",
        destination: `${apiOrigin}/files/:path*`,
      },
    ];

    if (process.env.NODE_ENV === "production" || process.env.VERCEL) {
      return rules;
    }

    try {
      const url = new URL(apiOrigin);
      if (url.hostname !== "127.0.0.1" && url.hostname !== "localhost") {
        return rules;
      }
    } catch {
      return rules;
    }

    return [
      ...rules,
      {
        source: "/dev-api/:path*",
        destination: `${apiOrigin}/:path*`,
      },
    ];
  },
};

export default nextConfig;
