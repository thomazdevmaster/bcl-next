import { getApiUrl } from "@/config/environment";
import type { PublicBoardMember } from "@/domains/board/publicDisplay";
import type { BoardPosition } from "@/domains/board/types";
import { BOARD_POSITION_VALUES } from "@/domains/board/types";
import type { MediaPost } from "@/domains/media/types";
import type { Presentation } from "@/domains/presentations/types";

function isBoardPosition(value: unknown): value is BoardPosition {
  return (
    typeof value === "string" &&
    (BOARD_POSITION_VALUES as readonly string[]).includes(value)
  );
}

function parsePublicBoardMember(
  value: unknown,
): PublicBoardMember | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const personName = String(record.personName ?? "").trim();
  if (!personName || !isBoardPosition(record.position)) return null;
  const positionLabel =
    typeof record.positionLabel === "string"
      ? record.positionLabel
      : undefined;
  return { personName, position: record.position, positionLabel };
}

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

export async function fetchPublicBoardMembers(): Promise<PublicBoardMember[]> {
  const payload = await fetchPublicJson<unknown[]>("/board-members/public");
  if (!payload) return [];
  return payload
    .map(parsePublicBoardMember)
    .filter((member): member is PublicBoardMember => member !== null);
}

export async function fetchPublicPresentation(
  id: string,
): Promise<Presentation | null> {
  if (!/^\d+$/.test(id)) return null;
  const presentation = await fetchPublicJson<Presentation>(
    `/presentations/${id}`,
    { cache: "no-store" },
  );
  if (!presentation || !presentation.isPublic) return null;
  return presentation;
}
