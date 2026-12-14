import {
  pollEventAudienceSchema,
  type PollEventAudienceFormValues,
} from "@/domains/polls/schemas/pollEventAudience.schema";

import {
  internalAgendaCategoryCapabilities,
  type InternalAgendaItemTab,
} from "./categoryTabs";
import {
  internalAgendaItemSchema,
  type InternalAgendaItemFormValues,
} from "./schemas/item.schema";
import type { InternalAgendaItemDetail } from "./types";

export type InternalAgendaTabCompletionStatus = "complete" | "incomplete";

export function internalAgendaItemTabStatuses({
  dataValues,
  audienceValues,
  item,
  documentCount = 0,
}: {
  dataValues: InternalAgendaItemFormValues;
  audienceValues: PollEventAudienceFormValues;
  item: InternalAgendaItemDetail;
  documentCount?: number;
}): Record<InternalAgendaItemTab, InternalAgendaTabCompletionStatus> {
  const category = item.category;
  const flags = internalAgendaCategoryCapabilities(category);
  const dadosComplete = internalAgendaItemSchema.safeParse(dataValues).success;

  const audienceComplete =
    pollEventAudienceSchema.safeParse(audienceValues).success;
  const participantesComplete =
    Boolean(item.participantsSkipped) ||
    (audienceComplete && item.participantCount > 0);

  const documentosComplete =
    !flags.usesDocuments ||
    documentCount > 0 ||
    Boolean(item.documentsSkipped);

  const pollEventsCount =
    item.pollEventsCount ?? (item.pollEventId != null ? 1 : 0);
  const enquetesComplete =
    !flags.usesPolls ||
    pollEventsCount > 0 ||
    Boolean(item.pollsSkipped);

  const repertoireCount = item.repertoireSongIds?.length ?? 0;
  const repertorioComplete =
    !flags.usesRepertoire ||
    repertoireCount > 0 ||
    Boolean(item.repertoireSkipped);

  const audioComplete =
    !flags.usesThemeAudio ||
    Boolean(item.themeAudioUrl && item.themeAudioUrl.trim()) ||
    Boolean(item.themeAudioSkipped);

  const publicacaoComplete = item.status === "published";

  return {
    dados: dadosComplete ? "complete" : "incomplete",
    participantes: participantesComplete ? "complete" : "incomplete",
    documentos: documentosComplete ? "complete" : "incomplete",
    enquetes: enquetesComplete ? "complete" : "incomplete",
    repertorio: repertorioComplete ? "complete" : "incomplete",
    audio: audioComplete ? "complete" : "incomplete",
    publicacao: publicacaoComplete ? "complete" : "incomplete",
  };
}