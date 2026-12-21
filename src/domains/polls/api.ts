import type { DocumentAudienceRequest } from "@/domains/documents/api";
import { apiFetch } from "@/lib/api";

import type { PollBallot, PollMineItem, PollRecord, PollResults } from "./types";
import type { PollDraftFormValues } from "./schemas/pollDraft.schema";
import {
  pollRecordToDraftForm,
  toPollDraftPayload,
} from "./schemas/pollDraft.schema";
import { toPollPublishPayload } from "./schemas/pollPublish.schema";
import type { PollPublishFormValues } from "./schemas/pollPublish.schema";

export function listPolls(
  status?: string,
  options?: { standalone?: boolean },
): Promise<PollRecord[]> {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (options?.standalone) params.set("standalone", "true");
  const query = params.toString() ? `?${params.toString()}` : "";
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
  options?: { eventId?: number },
): Promise<PollRecord> {
  const payload: Record<string, unknown> = {
    ...toPollDraftPayload(values),
  };
  if (options?.eventId != null) {
    payload.eventId = options.eventId;
  }
  return apiFetch<PollRecord>(`/polls/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function updatePollSecretBallot(
  id: number,
  secretBallot: boolean,
): Promise<PollRecord> {
  const current = await getPoll(id);
  return updatePoll(id, {
    ...pollRecordToDraftForm(current),
    secretBallot,
  });
}

export async function updateManyPollsSecretBallot(
  ids: number[],
  secretBallot: boolean,
): Promise<void> {
  await Promise.all(ids.map((id) => updatePollSecretBallot(id, secretBallot)));
}

export function deletePoll(id: number): Promise<void> {
  return apiFetch<void>(`/polls/${id}`, { method: "DELETE" });
}

export function cancelPoll(id: number): Promise<PollRecord> {
  return apiFetch<PollRecord>(`/polls/${id}/cancel`, { method: "POST" });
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

export function closePoll(
  id: number,
  body?: {
    publishResults?: boolean;
    acknowledgeIncomplete?: boolean;
    markMissingAsAbstained?: boolean;
  },
): Promise<PollRecord> {
  return apiFetch<PollRecord>(`/polls/${id}/close`, {
    method: "POST",
    body: JSON.stringify(body ?? {}),
  });
}

export function revealPollResults(
  id: number,
  body?: { acknowledgeIncomplete?: boolean; markMissingAsAbstained?: boolean },
): Promise<PollRecord> {
  return apiFetch<PollRecord>(`/polls/${id}/reveal-results`, {
    method: "POST",
    body: JSON.stringify(body ?? {}),
  });
}

export function getPollParticipation(id: number): Promise<{
  pollId: number;
  recipients: Array<{
    userId: number;
    displayName: string;
    status: "pending" | "voted" | "abstained";
    votedAt?: string;
  }>;
}> {
  return apiFetch(`/polls/${id}/participation`);
}

export function getPollLive(id: number): Promise<{
  pollId: number;
  status: string;
  recipientCount: number;
  votedCount: number;
  abstainedCount: number;
  pendingCount: number;
}> {
  return apiFetch(`/polls/${id}/live`);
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
  return listMyPollsGroupedLegacy();
}

async function listMyPollsGroupedLegacy(): Promise<{ items: PollMineItem[] }> {
  const grouped = await apiFetch<{
    events: Array<{ questions: PollMineItem[] }>;
    standalone: PollMineItem[];
  }>("/poll-events/mine");
  const items = [
    ...grouped.standalone,
    ...grouped.events.flatMap((event) => event.questions),
  ];
  return { items };
}

export function getPollBallot(id: number): Promise<PollBallot> {
  return apiFetch<PollBallot>(`/polls/${id}/ballot`);
}

export function submitPollBallot(
  id: number,
  body: {
    optionIds?: number[];
    textAnswer?: string;
    otherText?: string;
  },
): Promise<PollBallot> {
  return apiFetch<PollBallot>(`/polls/${id}/ballot`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function getPollResults(id: number): Promise<PollResults> {
  return apiFetch<PollResults>(`/polls/${id}/results`);
}