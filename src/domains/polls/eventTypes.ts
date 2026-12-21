import type { PollMineItem, PollRecord, PollResults, PollStatus } from "./types";

export type PollEventStatus = "draft" | "active" | "completed" | "cancelled";

export type PollBallotParticipationStatus = "pending" | "voted" | "abstained";

export type PollParticipationRecipient = {
  userId: number;
  displayName: string;
  status: PollBallotParticipationStatus;
  votedAt?: string;
};

export type PollLiveSnapshot = {
  pollId: number;
  status: PollStatus;
  recipientCount: number;
  votedCount: number;
  abstainedCount: number;
  pendingCount: number;
};

export type PollEventLive = {
  eventId: number;
  polls: PollLiveSnapshot[];
  questionsCount: number;
  revealedCount: number;
};

export type PollEventSummary = {
  id: number;
  title: string;
  description: string | null;
  responseRequired?: boolean;
  allowVoteChange?: boolean;
  status: PollEventStatus;
  recipientCount: number;
  submittedCount?: number;
  questionsCount: number;
  canPublishResults?: boolean;
  resultsPublished?: boolean;
  completedAt?: string | null;
  updatedAt: string;
  internalAgendaItemId?: number | null;
  internalAgendaItemTitle?: string | null;
};

export type PollEventAudienceSnapshot = {
  roleKeys: string[];
  userIds: number[];
  boardMembers: boolean;
  associateCategoryIds: number[];
};

export type PollEventDetail = PollEventSummary & {
  questions: PollRecord[];
  hasAudience: boolean;
  audience?: PollEventAudienceSnapshot;
};

export type PollEventParticipationState =
  | "not_started"
  | "draft"
  | "submitted"
  | "closed";

export type PollMineEventGroup = {
  eventId: number;
  title: string;
  description: string | null;
  status: PollEventStatus;
  allowVoteChange?: boolean;
  votesSubmitted?: boolean;
  participationState?: PollEventParticipationState;
  questionsCount: number;
  answeredCount?: number;
  votedCount: number;
  resultsPublished?: boolean;
  questions: PollMineItem[];
};

export type PollMineGrouped = {
  events: PollMineEventGroup[];
};

export type PollParticipationPoll = {
  pollId: number;
  question: string;
  recipients: PollParticipationRecipient[];
};

export type PollParticipationView =
  | {
      pollId: number;
      recipients: PollParticipationRecipient[];
    }
  | {
      eventId: number;
      polls: PollParticipationPoll[];
    };

export type PollEventShowcase = PollEventDetail & {
  votesSubmitted?: boolean;
  pollResults: Array<{
    pollId: number;
    question: string;
    status: PollStatus;
    responseRequired?: boolean;
    results?: PollResults;
  }>;
  participation?: PollParticipationView;
};

export const POLL_EVENT_STATUS_LABEL: Record<PollEventStatus, string> = {
  draft: "Rascunho",
  active: "Em andamento",
  completed: "Encerrado",
  cancelled: "Cancelada",
};