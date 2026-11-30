import type { NextConfig } from "next";

type RemotePatterns = NonNullable<NextConfig["images"]>["remotePatterns"];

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

export function apiFileImagePatterns(rawApiUrl?: string): RemotePatterns {
  const patterns: RemotePatterns = [
    { protocol: "http", hostname: "localhost", port: "8080", pathname: "/files/**" },
    { protocol: "http", hostname: "127.0.0.1", port: "8080", pathname: "/files/**" },
    { protocol: "http", hostname: "192.168.0.*", port: "8080", pathname: "/files/**" },
  ];
  const raw = rawApiUrl?.trim();
  if (!raw) return patterns;
  try {
    const url = new URL(raw);
    if (!url.hostname || url.hostname === "localhost" || url.hostname === "127.0.0.1") {
      return patterns;
    }
    patterns.push({
      protocol: url.protocol === "https:" ? "https" : "http",
      hostname: url.hostname,
      ...(url.port ? { port: url.port } : {}),
      pathname: "/files/**",
    });
  } catch {
    // URL inválida: mantém somente os padrões locais.
  }
  return patterns;
}
