import type { DocumentAudienceRequest } from "@/domains/documents/api";
import { apiFetch } from "@/lib/api";

import type { PollPublishFormValues } from "./schemas/pollPublish.schema";
import { toPollEventPublishPayload } from "./schemas/pollEventPublish.schema";
import type {
  PollEventDetail,
  PollEventLive,
  PollEventShowcase,
  PollEventSummary,
  PollMineGrouped,
  PollParticipationView,
} from "./eventTypes";
import type { PollRecord } from "./types";
import type { PollDraftFormValues } from "./schemas/pollDraft.schema";
import { toPollDraftPayload } from "./schemas/pollDraft.schema";

export function listPollEvents(
  internalAgendaItemId?: number,
): Promise<PollEventSummary[]> {
  const query =
    internalAgendaItemId != null
      ? `?internalAgendaItemId=${encodeURIComponent(String(internalAgendaItemId))}`
      : "";
  return apiFetch<PollEventSummary[]>(`/poll-events${query}`);
}

export function getPollEvent(id: number): Promise<PollEventDetail> {
  return apiFetch<PollEventDetail>(`/poll-events/${id}`);
}

export function createPollEvent(body: {
  title: string;
  description?: string;
  responseRequired?: boolean;
  allowVoteChange?: boolean;
  internalAgendaItemId?: number | null;
}): Promise<PollEventDetail> {
  return apiFetch<PollEventDetail>("/poll-events", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function updatePollEvent(
  id: number,
  body: {
    title?: string;
    description?: string;
    responseRequired?: boolean;
    allowVoteChange?: boolean;
    internalAgendaItemId?: number | null;
  },
): Promise<PollEventDetail> {
  return apiFetch<PollEventDetail>(`/poll-events/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

export function setPollEventAudience(
  id: number,
  audience: DocumentAudienceRequest,
): Promise<PollEventDetail> {
  return apiFetch<PollEventDetail>(`/poll-events/${id}/audience`, {
    method: "PUT",
    body: JSON.stringify({ audience }),
  });
}

export function previewPollEventAudience(
  audience: DocumentAudienceRequest,
): Promise<{ recipientCount: number }> {
  return apiFetch<{ recipientCount: number }>("/poll-events/audience-preview", {
    method: "POST",
    body: JSON.stringify({ audience }),
  });
}

export function addPollEventQuestion(
  eventId: number,
  values: PollDraftFormValues,
): Promise<PollRecord> {
  return apiFetch<PollRecord>(`/poll-events/${eventId}/questions`, {
    method: "POST",
    body: JSON.stringify(toPollDraftPayload(values)),
  });
}

export function publishPollEventQuestions(
  eventId: number,
  pollIds: number[],
  values: PollPublishFormValues,
  options?: { secretBallot?: boolean },
): Promise<{ eventId: number; published: PollRecord[] }> {
  return apiFetch(`/poll-events/${eventId}/publish`, {
    method: "POST",
    body: JSON.stringify(
      toPollEventPublishPayload(pollIds, values, options?.secretBallot),
    ),
  });
}

/** Publica rascunhos do evento usando audiência já salva e privacidade de cada pergunta. */
export function publishPollEventQuestionsDirect(
  eventId: number,
  pollIds: number[],
  notification?: { title?: string; body?: string },
): Promise<{ eventId: number; published: PollRecord[] }> {
  return apiFetch(`/poll-events/${eventId}/publish`, {
    method: "POST",
    body: JSON.stringify({
      pollIds,
      sendNotification: true,
      notificationTitle: notification?.title?.trim() || "Nova votação",
      notificationBody:
        notification?.body?.trim() ||
        "Há perguntas publicadas no evento para você responder.",
    }),
  });
}

export function revealPollEventResults(
  id: number,
  body?: {
    acknowledgeIncomplete?: boolean;
    markMissingAsAbstained?: boolean;
  },
): Promise<PollEventDetail> {
  return apiFetch<PollEventDetail>(`/poll-events/${id}/reveal-results`, {
    method: "POST",
    body: JSON.stringify(body ?? {}),
  });
}

export function closePollEvent(
  id: number,
  body?: {
    publishResults?: boolean;
    acknowledgeIncomplete?: boolean;
    markMissingAsAbstained?: boolean;
  },
): Promise<PollEventDetail> {
  return apiFetch<PollEventDetail>(`/poll-events/${id}/close`, {
    method: "POST",
    body: JSON.stringify(body ?? {}),
  });
}

export function submitPollEventVotes(eventId: number): Promise<{
  eventId: number;
  submitted: boolean;
  submittedAt: string;
}> {
  return apiFetch(`/poll-events/${eventId}/submit`, { method: "POST" });
}

export function completePollEvent(id: number): Promise<PollEventDetail> {
  return apiFetch<PollEventDetail>(`/poll-events/${id}/complete`, {
    method: "POST",
  });
}

export function cancelPollEvent(id: number): Promise<PollEventDetail> {
  return apiFetch<PollEventDetail>(`/poll-events/${id}/cancel`, {
    method: "POST",
  });
}

export function deletePollEvent(id: number): Promise<void> {
  return apiFetch<void>(`/poll-events/${id}`, {
    method: "DELETE",
  });
}

export function getPollEventLive(id: number): Promise<PollEventLive> {
  return apiFetch<PollEventLive>(`/poll-events/${id}/live`);
}

export function getPollEventParticipation(
  eventId: number,
  pollId?: number,
): Promise<PollParticipationView> {
  const query = pollId != null ? `?pollId=${pollId}` : "";
  return apiFetch<PollParticipationView>(
    `/poll-events/${eventId}/participation${query}`,
  );
}

export function getPollEventShowcase(eventId: number): Promise<PollEventShowcase> {
  return apiFetch<PollEventShowcase>(`/poll-events/${eventId}/showcase`);
}

export function migratePollEventBundle(body: {
  title: string;
  description?: string;
  pollIds: number[];
}): Promise<PollEventDetail> {
  return apiFetch<PollEventDetail>("/poll-events/migrate-bundle", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function listMyPollsGrouped(): Promise<PollMineGrouped> {
  return apiFetch<PollMineGrouped>("/poll-events/mine");
}