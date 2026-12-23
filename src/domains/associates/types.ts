import type { Auditable, EntityId, RecordStatus } from "../shared";
import type { RegistrationStatus } from "@/domains/people/registrationStatus";
import type { EnrollmentSituation } from "@/domains/enrollments/enrollmentSituation";

export type MaritalStatus =
  | "solteiro"
  | "casado"
  | "uniao_estavel"
  | "divorciado"
  | "viuvo"
  | "outro";

export const MARITAL_STATUS_LABEL: Record<MaritalStatus, string> = {
  solteiro: "Solteiro(a)",
  casado: "Casado(a)",
  uniao_estavel: "União estável",
  divorciado: "Divorciado(a)",
  viuvo: "Viúvo(a)",
  outro: "Outro",
};

export interface MaritalStatusOption {
  value: MaritalStatus | "";
  label: string;
  icon: string;
}

export const MARITAL_STATUS_OPTIONS: MaritalStatusOption[] = [
  { value: "", label: "Selecione…", icon: "help_outline" },
  { value: "solteiro", label: MARITAL_STATUS_LABEL.solteiro, icon: "person" },
  { value: "casado", label: MARITAL_STATUS_LABEL.casado, icon: "favorite" },
  {
    value: "uniao_estavel",
    label: MARITAL_STATUS_LABEL.uniao_estavel,
    icon: "diversity_2",
  },
  {
    value: "divorciado",
    label: MARITAL_STATUS_LABEL.divorciado,
    icon: "heart_broken",
  },
  { value: "viuvo", label: MARITAL_STATUS_LABEL.viuvo, icon: "self_improvement" },
  { value: "outro", label: MARITAL_STATUS_LABEL.outro, icon: "more_horiz" },
];

export interface AssociateCategory extends Auditable {
  id: EntityId;
  name: string;
  slug: string;
  active: boolean;
  createdBy?: EntityId | null;
  updatedBy?: EntityId | null;
}

export interface Associate extends Auditable {
  id: EntityId;
  enrollmentNumber: string;
  registeredAt: string;
  categoryId: EntityId;
  category?: AssociateCategory | null;
  firstName: string;
  lastName: string;
  fullName?: string;
  birthDate?: string | null;
  cpf?: string | null;
  rg?: string | null;
  email?: string | null;
  phone: string;
  postalCode?: string | null;
  street?: string | null;
  addressNumber?: string | null;
  complement?: string | null;
  unit?: string | null;
  neighborhood?: string | null;
  city?: string | null;
  state?: string | null;
  maritalStatus?: MaritalStatus | null;
  profession?: string | null;
  photoUrl?: string | null;
  notes?: string | null;
  wantsUser: boolean;
  status: RecordStatus;
  registrationStatus?: RegistrationStatus;
  personUpdatedAt?: string;
  personId: EntityId;
  guardianId?: EntityId | null;
  isUser?: boolean;
  userId?: EntityId | null;
  username?: string | null;
  roles?: string[];
  lastLoginAt?: string | null;
  lastSeenAt?: string | null;
  userActive?: boolean;
  cardPayload?: Record<string, unknown> | null;
  /** Sem matrícula em andamento ou vigente — pode abrir nova matrícula. */
  canStartEnrollment?: boolean;
  /** Assistente Novo associado ainda não confirmado (rascunho aberto). */
  registrationDraftId?: EntityId | null;
  registrationDraftPending?: boolean;
  registrationDraftStep?: string | null;
  /** Marcou usuário no rascunho, conta ainda não criada no commit-profiles. */
  registrationDraftCreateUser?: boolean;
  /** Situação da matrícula vigente ou em andamento; `absent` = sem matrícula. */
  enrollmentSituation?: EnrollmentSituation;
  enrollmentId?: EntityId | null;
  createdBy?: EntityId | null;
  updatedBy?: EntityId | null;
}

export interface PublicAssociate {
  id: EntityId;
  fullName: string;
  registeredAt: string;
  categoryName: string;
}

export interface AssociateUpdateLink {
  id: EntityId;
  associateId: EntityId;
  expiresAt: string;
  revokedAt?: string | null;
  usedAt?: string | null;
  createdAt: string;
  createdBy?: EntityId | null;
  active?: boolean;
  token?: string;
  url?: string;
}

export function formatEnrollmentNumber(value: string | number): string {
  const digits = String(value).replace(/\D/g, "");
  if (!digits) return "";
  return digits.padStart(4, "0");
}

export function associateFullName(
  associate: Pick<Associate, "firstName" | "lastName" | "fullName">,
): string {
  if (associate.fullName?.trim()) return associate.fullName.trim();
  return `${associate.firstName} ${associate.lastName}`.trim();
}