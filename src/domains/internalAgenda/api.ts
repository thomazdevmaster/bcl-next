import { apiFetch } from "@/lib/api";

import type { DocumentAudienceRequest } from "@/domains/documents/api";
import type { InternalAgendaCategoryFormValues } from "./schemas/category.schema";
import type { InternalAgendaPublicationSettingsValues } from "./schemas/publicationSettings.schema";
import type { InternalAgendaPublishFormValues } from "./schemas/publish.schema";
import type {
  InternalAgendaCategory,
  InternalAgendaItemDetail,
  InternalAgendaItemSummary,
  InternalAgendaParticipantView,
  InternalAgendaParticipantsResponse,
} from "./types";

export function listInternalAgendaCategories(): Promise<InternalAgendaCategory[]> {
  return apiFetch<InternalAgendaCategory[]>("/internal-agenda/categories");
}

export function saveInternalAgendaCategory(
  values: InternalAgendaCategoryFormValues,
  editing: InternalAgendaCategory | null,
): Promise<InternalAgendaCategory> {
  const payload = {
    name: values.name,
    description: values.description.trim() || undefined,
    icon: values.icon.trim() || "event",
    active: values.active,
    presenceRequired: values.presenceRequired,
    usesDocuments: values.usesDocuments,
    usesPolls: values.usesPolls,
    usesRepertoire: values.usesRepertoire,
    usesThemeAudio: values.usesThemeAudio,
    publicByDefault: values.publicByDefault,
  };
  return editing
    ? apiFetch<InternalAgendaCategory>(`/internal-agenda/categories/${editing.id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      })
    : apiFetch<InternalAgendaCategory>("/internal-agenda/categories", {
        method: "POST",
        body: JSON.stringify(payload),
      });
}

export function deleteInternalAgendaCategory(id: number): Promise<void> {
  return apiFetch<void>(`/internal-agenda/categories/${id}`, { method: "DELETE" });
}

export function listInternalAgendaItems(): Promise<InternalAgendaItemSummary[]> {
  return apiFetch<InternalAgendaItemSummary[]>("/internal-agenda/items");
}

export function listMyInternalAgendaItems(): Promise<InternalAgendaItemSummary[]> {
  return apiFetch<InternalAgendaItemSummary[]>("/internal-agenda/items/mine");
}

export function getInternalAgendaItem(id: number): Promise<InternalAgendaItemDetail> {
  return apiFetch<InternalAgendaItemDetail>(`/internal-agenda/items/${id}`);
}

export function createInternalAgendaItem(
  body: Record<string, unknown>,
): Promise<InternalAgendaItemDetail> {
  return apiFetch<InternalAgendaItemDetail>("/internal-agenda/items", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function updateInternalAgendaItem(
  id: number,
  body: Record<string, unknown>,
): Promise<InternalAgendaItemDetail> {
  return apiFetch<InternalAgendaItemDetail>(`/internal-agenda/items/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

export function deleteInternalAgendaItem(id: number): Promise<void> {
  return apiFetch<void>(`/internal-agenda/items/${id}`, { method: "DELETE" });
}

export type InternalAgendaParticipantsMode = "add" | "remove" | "replace";

export function setInternalAgendaParticipants(
  id: number,
  audience: DocumentAudienceRequest,
  mode: InternalAgendaParticipantsMode = "replace",
): Promise<InternalAgendaItemDetail> {
  return apiFetch<InternalAgendaItemDetail>(`/internal-agenda/items/${id}/participants`, {
    method: "PUT",
    body: JSON.stringify({ mode, audience }),
  });
}

export function previewInternalAgendaAudience(
  audience: DocumentAudienceRequest,
): Promise<{ recipientCount: number }> {
  return apiFetch<{ recipientCount: number }>("/internal-agenda/audience-preview", {
    method: "POST",
    body: JSON.stringify({ audience }),
  });
}

export function removeInternalAgendaParticipant(
  itemId: number,
  userId: number,
): Promise<InternalAgendaItemDetail> {
  return apiFetch<InternalAgendaItemDetail>(
    `/internal-agenda/items/${itemId}/participants/${userId}`,
    { method: "DELETE" },
  );
}

export function inviteInternalAgendaItem(
  id: number,
  body: {
    notificationTitle?: string;
    notificationBody?: string;
    sendNotification?: boolean;
    userIds?: number[];
  },
): Promise<InternalAgendaItemDetail> {
  return apiFetch<InternalAgendaItemDetail>(`/internal-agenda/items/${id}/invite`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function listInternalAgendaParticipantStatuses(
  id: number,
): Promise<InternalAgendaParticipantsResponse> {
  return apiFetch<InternalAgendaParticipantsResponse>(
    `/internal-agenda/items/${id}/participants`,
  );
}

export function getInternalAgendaParticipantView(
  id: number,
): Promise<InternalAgendaParticipantView> {
  return apiFetch<InternalAgendaParticipantView>(
    `/internal-agenda/items/${id}/participant-view`,
  );
}

export function confirmInternalAgendaAttendance(
  id: number,
  body: { decline?: boolean; justification?: string },
): Promise<InternalAgendaParticipantView> {
  return apiFetch<InternalAgendaParticipantView>(
    `/internal-agenda/items/${id}/attendance`,
    {
      method: "POST",
      body: JSON.stringify(body),
    },
  );
}

export function confirmInternalAgendaAwareness(
  id: number,
): Promise<InternalAgendaParticipantView> {
  return apiFetch<InternalAgendaParticipantView>(
    `/internal-agenda/items/${id}/awareness`,
    { method: "POST", body: JSON.stringify({}) },
  );
}

export function saveInternalAgendaPublicationDraft(
  id: number,
  values: InternalAgendaPublicationSettingsValues,
): Promise<InternalAgendaItemDetail> {
  return apiFetch<InternalAgendaItemDetail>(
    `/internal-agenda/items/${id}/publication-draft`,
    {
      method: "PUT",
      body: JSON.stringify({
        publishOnAgenda: values.publishOnAgenda,
      }),
    },
  );
}

export function cancelInternalAgendaItem(
  id: number,
  cancellationReason: string,
): Promise<InternalAgendaItemDetail> {
  return apiFetch<InternalAgendaItemDetail>(
    `/internal-agenda/items/${id}/cancel`,
    {
      method: "POST",
      body: JSON.stringify({ cancellationReason: cancellationReason.trim() }),
    },
  );
}

export function publishInternalAgendaItem(
  id: number,
  values: InternalAgendaPublishFormValues,
  settings: InternalAgendaPublicationSettingsValues,
): Promise<InternalAgendaItemDetail> {
  return apiFetch<InternalAgendaItemDetail>(`/internal-agenda/items/${id}/publish`, {
    method: "POST",
    body: JSON.stringify({
      publishOnAgenda: values.publishOnAgenda ?? settings.publishOnAgenda,
      sendNotification: values.sendNotification,
      notificationTitle: values.notificationTitle?.trim() || undefined,
      notificationBody: values.notificationBody?.trim() || undefined,
      audience: {
        roleKeys: values.roleKeys,
        userIds: values.userIds.map(Number).filter((n) => n > 0),
        boardMembers: values.boardMembers,
        associateCategoryIds: values.associateCategoryIds.map(Number).filter((n) => n > 0),
      },
    }),
  });
}

export function createInternalAgendaPollEvent(
  id: number,
): Promise<InternalAgendaItemDetail> {
  return apiFetch<InternalAgendaItemDetail>(`/internal-agenda/items/${id}/poll-event`, {
    method: "POST",
    body: JSON.stringify({}),
  });
}