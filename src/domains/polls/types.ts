export type PollStatus =
  | "draft"
  | "published"
  | "closed"
  | "results_revealed"
  | "cancelled";

export type PollAnswerKind = "choice" | "text";

export type PollSelectionMode = "single" | "multiple";

export type PollParticipantStatus =
  | "awaiting_vote"
  | "voted"
  | "draft_vote"
  | "submitted"
  | "results_available"
  | "pending";

export type PollOptionKind = "standard" | "other";

export type PollOption = {
  id: number;
  letter: string;
  label: string;
  sortOrder: number;
  imageUrl?: string | null;
  audioUrl?: string | null;
  optionKind?: PollOptionKind;
};

export type PollRecord = {
  id: number;
  title: string | null;
  question: string;
  status: PollStatus;
  secretBallot: boolean;
  responseRequired?: boolean;
  answerKind: PollAnswerKind;
  selectionMode: PollSelectionMode | null;
  notificationTitle: string | null;
  notificationBody: string | null;
  sendNotification: boolean;
  recipientCount: number;
  respondedCount: number;
  votesCount?: number;
  eligibleCount?: number;
  topOptionLabel?: string | null;
  topOptionCount?: number;
  /** Presente quando a pergunta pertence a um evento de enquete. */
  eventId?: number | null;
  publishedAt: string | null;
  resultsRevealedAt: string | null;
  updatedAt: string;
  options?: PollOption[];
};

export type PollMineItem = {
  pollId: number;
  title: string | null;
  question: string;
  status: PollStatus;
  secretBallot: boolean;
  voted: boolean;
  participantStatus: PollParticipantStatus;
  publishedAt: string | null;
};

export type PollBallot = {
  id: number;
  title: string | null;
  question: string;
  status: PollStatus;
  secretBallot: boolean;
  responseRequired?: boolean;
  answerKind: PollAnswerKind;
  selectionMode: PollSelectionMode | null;
  canVote: boolean;
  resultsRevealed: boolean;
  options?: PollOption[];
  myVote?: {
    ballotStatus?: string;
    submittedAt: string;
    textAnswer?: string;
    otherText?: string;
    optionIds?: number[];
  };
};

export type PollResultsParticipant = {
  userId: number;
  displayName: string;
  lastSeenAt?: string | null;
  votedAt: string;
  ballotStatus: "voted" | "abstained";
  answer?: string;
};

export type PollResultsChoice = {
  optionId: number;
  letter: string;
  label: string;
  imageUrl?: string;
  audioUrl?: string;
  optionKind?: PollOptionKind;
  count: number;
  mine?: boolean;
  voters?: Array<{
    userId: number;
    displayName: string;
    lastSeenAt?: string | null;
    votedAt?: string;
  }>;
};

export type PollResults = {
  pollId: number;
  status: PollStatus;
  secretBallot: boolean;
  resultsRevealed: boolean;
  managementPreview?: boolean;
  recipientCount: number;
  respondedCount: number;
  abstainedCount?: number;
  participation?: PollResultsParticipant[];
  choices?: PollResultsChoice[];
  textResponses?: Array<{
    text: string;
    mine?: boolean;
    userId?: number;
    displayName?: string;
    lastSeenAt?: string | null;
    votedAt?: string;
  }>;
};

export const POLL_STATUS_LABEL: Record<PollStatus, string> = {
  draft: "Rascunho",
  published: "Publicada",
  closed: "Encerrada",
  results_revealed: "Resultados revelados",
  cancelled: "Cancelada",
};

export const POLL_PARTICIPANT_STATUS_LABEL: Record<PollParticipantStatus, string> =
  {
    awaiting_vote: "Aguardando seu voto",
    voted: "Voto registrado",
    draft_vote: "Rascunho salvo",
    submitted: "Votos enviados",
    results_available: "Resultados disponíveis",
    pending: "Pendente",
  };