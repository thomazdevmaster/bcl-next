export type DataSubjectRequestType =
  | "confirmation"
  | "access"
  | "correction"
  | "anonymization"
  | "elimination"
  | "portability"
  | "revocation"
  | "information";

export const DATA_SUBJECT_REQUEST_TYPE_LABEL: Record<
  DataSubjectRequestType,
  string
> = {
  confirmation: "Confirmação de tratamento",
  access: "Acesso aos dados",
  correction: "Correção",
  anonymization: "Anonimização",
  elimination: "Eliminação",
  portability: "Portabilidade",
  revocation: "Revogação de consentimento",
  information: "Informação sobre compartilhamento",
};

export type DataSubjectRequestStatus =
  | "received"
  | "in_progress"
  | "completed"
  | "rejected";

export const DATA_SUBJECT_REQUEST_STATUS_LABEL: Record<
  DataSubjectRequestStatus,
  string
> = {
  received: "Recebida",
  in_progress: "Em análise",
  completed: "Concluída",
  rejected: "Indeferida",
};

export interface DataSubjectRequest {
  id: number;
  protocol: string;
  requesterName: string;
  requesterEmail: string;
  requesterPhone?: string | null;
  requestType: DataSubjectRequestType;
  details?: string | null;
  status: DataSubjectRequestStatus;
  responseNotes?: string | null;
  createdAt: string;
  dueAt?: string | null;
  closedAt?: string | null;
}

export interface ConsentDefinition {
  id: number;
  code: string;
  label: string;
  description?: string | null;
  required: boolean;
  active: boolean;
}

export interface ConsentRecord {
  id: number;
  consentDefinitionId: number;
  code?: string;
  label?: string;
  granted: boolean;
  grantedAt?: string | null;
  revokedAt?: string | null;
}

export interface LegalAcceptance {
  id: number;
  documentCode: string;
  versionCode: string;
  acceptedAt: string;
  channel: string;
}

export interface GuardianDependent {
  personId: number;
  displayName?: string | null;
  birthDate?: string | null;
  relationship?: string | null;
  consents?: ConsentRecord[];
}