import type { DocumentAudienceRequest } from "@/domains/documents/api";
import { apiFetch } from "@/lib/api";

import type { PollBallot, PollMineItem, PollRecord, PollResults } from "./types";
import type { PollDraftFormValues } from "./schemas/pollDraft.schema";
import { toPollDraftPayload } from "./schemas/pollDraft.schema";
import { toPollPublishPayload } from "./schemas/pollPublish.schema";
import type { PollPublishFormValues } from "./schemas/pollPublish.schema";

export function listPolls(status?: string): Promise<PollRecord[]> {
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  return apiFetch<PollRecord[]>(`/polls${query}`);
}

export function getPoll(id: number): Promise<PollRecord> {
  return apiFetch<PollRecord>(`/polls/${id}`);
}

export function createPoll(values: PollDraftFormValues): Promise<PollRecord> {
  return apiFetch<PollRecord>("/polls", {
    method: "POST",
    body: JSON.stringify(toPollDraftPayload(values)),
  });
}

export function updatePoll(
  id: number,
  values: PollDraftFormValues,
): Promise<PollRecord> {
  return apiFetch<PollRecord>(`/polls/${id}`, {
    method: "PUT",
    body: JSON.stringify(toPollDraftPayload(values)),
  });
}

export function deletePoll(id: number): Promise<void> {
  return apiFetch<void>(`/polls/${id}`, { method: "DELETE" });
}

export function publishPoll(
  id: number,
  values: PollPublishFormValues,
): Promise<PollRecord> {
  return apiFetch<PollRecord>(`/polls/${id}/publish`, {
    method: "POST",
    body: JSON.stringify(toPollPublishPayload(values)),
  });
}

export function revealPollResults(id: number): Promise<PollRecord> {
  return apiFetch<PollRecord>(`/polls/${id}/reveal-results`, {
    method: "POST",
  });
}

export function previewPollAudience(
  audience: DocumentAudienceRequest,
): Promise<{ recipientCount: number }> {
  return apiFetch<{ recipientCount: number }>("/polls/audience-preview", {
    method: "POST",
    body: JSON.stringify({ audience }),
  });
}

export function listMyPolls(): Promise<{ items: PollMineItem[] }> {
  return apiFetch<{ items: PollMineItem[] }>("/polls/mine");
}

export function getPollBallot(id: number): Promise<PollBallot> {
  return apiFetch<PollBallot>(`/polls/${id}/ballot`);
}

export function submitPollBallot(
  id: number,
  body: { optionIds?: number[]; textAnswer?: string },
): Promise<PollBallot> {
  return apiFetch<PollBallot>(`/polls/${id}/ballot`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function getPollResults(id: number): Promise<PollResults> {
  return apiFetch<PollResults>(`/polls/${id}/results`);
}