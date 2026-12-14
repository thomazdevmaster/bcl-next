const PRODUCTION_API_URL = "https://api.bandacarmelitana.org";
const DEVELOPMENT_API_URL = "http://127.0.0.1:8080";

function isHostedProduction(): boolean {
  return process.env.VERCEL === "1" || process.env.NODE_ENV === "production";
}

/** URL da API para Server Components (sem rewrite LAN do navegador). */
export function getServerApiUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (configured) {
    try {
      const url = new URL(configured);
      if (url.hostname === "localhost") {
        url.hostname = "127.0.0.1";
      }
      return url.toString().replace(/\/$/, "");
    } catch {
      return configured.replace(/\/$/, "");
    }
  }
  return isHostedProduction() ? PRODUCTION_API_URL : DEVELOPMENT_API_URL;
}