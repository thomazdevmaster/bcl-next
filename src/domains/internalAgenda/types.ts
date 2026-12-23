export type InternalAgendaCategoryCapabilities = {
  usesDocuments?: boolean;
  usesPolls?: boolean;
  usesRepertoire?: boolean;
  usesThemeAudio?: boolean;
};

export type InternalAgendaCategory = InternalAgendaCategoryCapabilities & {
  id: number;
  name: string;
  slug: string;
  icon: string;
  active: boolean;
  presenceRequired: boolean;
  publicByDefault?: boolean;
  isSystem?: boolean;
  description?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type InternalAgendaItemCategory = InternalAgendaCategoryCapabilities & {
  id: number;
  name: string;
  slug: string;
  icon: string;
  presenceRequired: boolean;
  publicByDefault?: boolean;
  isSystem?: boolean;
};

export type InternalAgendaItemStatus = "draft" | "published" | "cancelled";
export type InternalAgendaVisibility = "public" | "internal";

export type InternalAgendaItemSummary = {
  id: number;
  title: string;
  status: InternalAgendaItemStatus;
  visibility: InternalAgendaVisibility;
  startsAt?: string | null;
  participantCount: number;
  documentCount?: number;
  pollEventsCount?: number;
  pollQuestionsCount?: number;
  categoryId?: number | null;
  categoryName?: string;
  categoryIcon?: string | null;
  presenceRequired?: boolean;
  /** @deprecated Prefer pollEventsCount — mantido só para payloads legados. */
  pollEventId?: number | null;
  presentationId?: number | null;
  updatedAt: string;
  cancelledAt?: string | null;
  cancellationReason?: string | null;
};

export type InternalAgendaPublicationDraft = {
  publishOnAgenda?: boolean;
  /** Legado — o tipo na agenda segue a categoria do evento (aba Dados). */
  eventTypeId?: number;
};

export type InternalAgendaItemDetail = InternalAgendaItemSummary & {
  description?: string | null;
  venue?: string;
  videoUrl?: string | null;
  coverUrl?: string | null;
  endsAt?: string | null;
  themeAudioUrl?: string | null;
  repertoireSongIds?: number[];
  documentsSkipped?: boolean;
  pollsSkipped?: boolean;
  repertoireSkipped?: boolean;
  themeAudioSkipped?: boolean;
  participantsSkipped?: boolean;
  category?: InternalAgendaItemCategory | null;
  participantAudience?: Record<string, unknown>;
  publishedAt?: string | null;
  publicationDraft?: InternalAgendaPublicationDraft | null;
  createdAt: string;
  /** Presente só na resposta de POST …/poll-event. */
  createdPollEventId?: number;
};

export type InternalAgendaParticipantRow = {
  userId: number;
  displayName?: string;
  firstName?: string;
  lastSeenAt?: string | null;
  invitedAt?: string | null;
  attendanceStatus: "pending" | "confirmed" | "declined";
  justification?: string | null;
  awarenessAt?: string | null;
};

export type InternalAgendaParticipantsResponse = {
  itemId: number;
  presenceRequired: boolean;
  recipients: InternalAgendaParticipantRow[];
};

export type InternalAgendaParticipantView = InternalAgendaItemDetail & {
  presenceRequired: boolean;
  myParticipation: {
    attendanceStatus: string;
    justification?: string | null;
    awarenessAt?: string | null;
  };
};