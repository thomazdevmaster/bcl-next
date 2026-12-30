import { getAccessToken } from "@/core/auth/accessToken";
import { getApiUrl } from "@/config/environment";
import { apiFetch } from "@/lib/api";
import { fetchPublicJson } from "@/lib/publicApi";

import type {
  CommunityStory,
  CommunityStoryMediaReview,
  PublicCommunityStory,
} from "./types";

export async function listPublicCommunityStories(): Promise<
  PublicCommunityStory[]
> {
  const data = await fetchPublicJson<PublicCommunityStory[]>(
    "/community-stories/public",
  );
  return data ?? [];
}

export async function getPublicCommunityStoryBySlug(
  slug: string,
): Promise<PublicCommunityStory | null> {
  return fetchPublicJson<PublicCommunityStory>(
    `/community-stories/public/${encodeURIComponent(slug)}`,
  );
}

export async function listMyCommunityStories(): Promise<CommunityStory[]> {
  return apiFetch<CommunityStory[]>("/me/community-stories");
}

export async function getMyCommunityStory(id: number): Promise<CommunityStory> {
  return apiFetch<CommunityStory>(`/me/community-stories/${id}`);
}

export async function createMyCommunityStory(
  body: Record<string, unknown>,
): Promise<CommunityStory> {
  return apiFetch<CommunityStory>("/me/community-stories", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function patchMyCommunityStory(
  id: number,
  body: Record<string, unknown>,
): Promise<CommunityStory> {
  return apiFetch<CommunityStory>(`/me/community-stories/${id}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export async function submitMyCommunityStory(id: number): Promise<CommunityStory> {
  return apiFetch<CommunityStory>(`/me/community-stories/${id}/submit`, {
    method: "POST",
  });
}

export async function approveMyCommunityStoryPublication(
  id: number,
): Promise<CommunityStory> {
  return apiFetch<CommunityStory>(
    `/me/community-stories/${id}/approve-publication`,
    { method: "POST" },
  );
}

export async function requestMyCommunityStoryRevision(
  id: number,
  feedback: string,
): Promise<CommunityStory> {
  return apiFetch<CommunityStory>(
    `/me/community-stories/${id}/request-revision`,
    {
      method: "POST",
      body: JSON.stringify({ feedback }),
    },
  );
}

export async function listCurationCommunityStories(
  status?: string,
): Promise<CommunityStory[]> {
  const query =
    status && status !== "all"
      ? `?status=${encodeURIComponent(status)}`
      : "";
  return apiFetch<CommunityStory[]>(`/community-stories${query}`);
}

export async function getCurationCommunityStory(
  id: number,
): Promise<CommunityStory> {
  return apiFetch<CommunityStory>(`/community-stories/${id}`);
}

export async function patchCurationCommunityStory(
  id: number,
  body: Record<string, unknown>,
): Promise<CommunityStory> {
  return apiFetch<CommunityStory>(`/community-stories/${id}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export async function sendCommunityStoryForAuthorApproval(
  id: number,
): Promise<CommunityStory> {
  return apiFetch<CommunityStory>(
    `/community-stories/${id}/send-for-author-approval`,
    { method: "POST" },
  );
}

export async function rejectCommunityStory(
  id: number,
  reason: string,
): Promise<CommunityStory> {
  return apiFetch<CommunityStory>(`/community-stories/${id}/reject`, {
    method: "POST",
    body: JSON.stringify({ reason }),
  });
}

export async function deleteCurationCommunityStory(id: number): Promise<void> {
  await apiFetch<void>(`/community-stories/${id}`, { method: "DELETE" });
}

export async function requestAuthorCorrectionCommunityStory(
  id: number,
  message: string,
  mediaReviews?: CommunityStoryMediaReview[],
): Promise<CommunityStory> {
  return apiFetch<CommunityStory>(
    `/community-stories/${id}/request-author-correction`,
    {
      method: "POST",
      body: JSON.stringify({ message, mediaReviews }),
    },
  );
}

/** Upload autenticado (mesmo endpoint do blog). */
export async function uploadCommunityStoryFile(file: File): Promise<string> {
  const token = getAccessToken();
  if (!token) {
    throw new Error("Entre na sua conta para enviar arquivos.");
  }
  const body = new FormData();
  body.append("file", file);
  const response = await fetch(`${getApiUrl()}/uploads`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body,
  });
  const payload = (await response.json().catch(() => null)) as {
    url?: string;
    error?: string;
  } | null;
  if (!response.ok || !payload?.url) {
    throw new Error(payload?.error ?? "Não foi possível enviar o arquivo.");
  }
  return payload.url;
}