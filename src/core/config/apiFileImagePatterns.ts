import type { NextConfig } from "next";

type RemotePatterns = NonNullable<NextConfig["images"]>["remotePatterns"];
type RemotePattern = NonNullable<RemotePatterns>[number];

/** Host público da API (arquivos `/files/*` no MinIO via backend). */
export const PUBLIC_API_FILES_HOST = "api.bandacarmelitana.org";

function isPrivateHostname(hostname: string): boolean {
  const host = hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (host === "localhost" || host === "127.0.0.1" || host === "::1" || host.endsWith(".local")) return true;
  const parts = host.split(".").map((part) => Number(part));
  if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) return false;
  const [a, b] = parts;
  return a === 10 || (a === 192 && b === 168) || (a === 172 && b >= 16 && b <= 31);
}

/** A API local responde em IP privado; o otimizador do Next só busca essa origem quando isto é verdadeiro. */
export function allowsLocalApiImages(rawApiUrl?: string): boolean {
  const raw = rawApiUrl?.trim() || "http://127.0.0.1:8080";
  try {
    return isPrivateHostname(new URL(raw).hostname);
  } catch {
    return false;
  }
}

function patternForApiHost(
  protocol: "http" | "https",
  hostname: string,
  port?: string,
): RemotePattern {
  return {
    protocol,
    hostname,
    ...(port ? { port } : {}),
    pathname: "/files/**",
  };
}

function hasPattern(patterns: RemotePatterns, candidate: RemotePattern): boolean {
  return Boolean(
    patterns?.some(
      (pattern) =>
        pattern.protocol === candidate.protocol &&
        pattern.hostname === candidate.hostname &&
        (pattern.port ?? "") === (candidate.port ?? ""),
    ),
  );
}

function pushPattern(patterns: RemotePatterns, candidate: RemotePattern) {
  if (!hasPattern(patterns, candidate)) {
    patterns?.push(candidate);
  }
}

export function apiFileImagePatterns(rawApiUrl?: string): RemotePatterns {
  const patterns: RemotePatterns = [
    patternForApiHost("http", "localhost", "8080"),
    patternForApiHost("http", "127.0.0.1", "8080"),
    patternForApiHost("http", "192.168.0.*", "8080"),
  ];

  // Dump de prod no Postgres local: mídia continua com URL absoluta da API pública.
  if (process.env.NODE_ENV === "development") {
    pushPattern(patterns, patternForApiHost("https", PUBLIC_API_FILES_HOST));
  }

  const raw = rawApiUrl?.trim();
  if (!raw) return patterns;

  try {
    const url = new URL(raw);
    if (!url.hostname) return patterns;

    const protocol = url.protocol === "https:" ? "https" : "http";
    const port = url.port || undefined;
    pushPattern(patterns, patternForApiHost(protocol, url.hostname, port));

    if (url.hostname === "localhost" && port) {
      pushPattern(patterns, patternForApiHost("http", "127.0.0.1", port));
    }
    if (url.hostname === "127.0.0.1" && port) {
      pushPattern(patterns, patternForApiHost("http", "localhost", port));
    }
  } catch {
    // URL inválida: mantém somente os padrões locais.
  }

  return patterns;
}