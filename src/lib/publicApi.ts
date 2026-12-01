import { getApiUrl } from "@/config/environment";
import type { MediaPost } from "@/domains/media/types";
import type { Presentation } from "@/domains/presentations/types";

/**
 * Fetch público no servidor (metadata/OG). Sem Bearer — só rotas permitidas na API.
 */
export async function fetchPublicJson<T>(
  path: string,
  init?: RequestInit,
): Promise<T | null> {
  try {
    const response = await fetch(`${getApiUrl()}${path}`, {
      ...init,
      headers: {
        Accept: "application/json",
        ...(init?.headers ?? {}),
      },
      next: init?.cache ? undefined : { revalidate: 60 },
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export async function fetchPublishedMediaBySlug(
  slug: string,
): Promise<MediaPost | null> {
  const posts = await fetchPublicJson<MediaPost[]>("/media");
  if (!posts) return null;
  return (
    posts.find(
      (post) => post.slug === slug && post.status === "published",
    ) ?? null
  );
}

export async function fetchPublicPresentation(
  id: string,
): Promise<Presentation | null> {
  if (!/^\d+$/.test(id)) return null;
  const presentation = await fetchPublicJson<Presentation>(
    `/presentations/${id}`,
  );
  if (!presentation || !presentation.isPublic) return null;
  return presentation;
}
