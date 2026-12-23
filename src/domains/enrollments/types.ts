export type EnrollmentStatus =
  | "draft"
  | "awaiting_signature"
  | "completed"
  | "expiring"
  | "expired"
  | "inactive"
  | "cancelled";

export const ENROLLMENT_CYCLE_STATUSES: EnrollmentStatus[] = [
  "completed",
  "expiring",
  "expired",
  "inactive",
];

export function isEnrollmentCycleStatus(status: EnrollmentStatus | string): boolean {
  return ENROLLMENT_CYCLE_STATUSES.includes(status as EnrollmentStatus);
}

export type EnrollmentStepId =
  | "associate"
  | "personal"
  | "guardian"
  | "musician"
  | "student"
  | "user"
  | "documents";

export type EnrollmentRole = "musico" | "aluno" | "socio" | "amigos";

export type EnrollmentGuardianPayload = {
  fullName: string;
  birthDate: string;
  phone: string;
  email: string;
};

export type EnrollmentMusicianPayload = {
  section: string;
  experience: string;
  defaultVoice: string;
  ownInstrument: boolean;
  joinedAt: string;
  playedInstrumentId: string;
};

export type EnrollmentStudentPayload = {
  enrollmentDate: string;
  classGroup: string;
  level: string;
};

export type EnrollmentDraftPayload = {
  associateId: string;
  existingPersonId: string;
  fullName: string;
  birthDate: string;
  phone: string;
  email: string;
  cpf: string;
  rg: string;
  postalCode: string;
  street: string;
  addressNumber: string;
  complement: string;
  unit: string;
  neighborhood: string;
  city: string;
  state: string;
  isMusician: boolean;
  isStudent: boolean;
  createUser: boolean;
  guardianId: string;
  guardianRelationship: string;
  guardian: EnrollmentGuardianPayload;
  musician: EnrollmentMusicianPayload;
  student: EnrollmentStudentPayload;
  username: string;
  password: string;
  confirmPassword: string;
  roles: EnrollmentRole[];
  selectedDocumentIds: number[];
  documentBodyHtml: Record<string, string>;
};

export type EnrollmentGeneratedDocument = {
  id?: number;
  requiredDocumentId: number;
  documentId: number;
  fileUrl: string;
  name?: string;
  title?: string;
  signed?: boolean;
  signedAt?: string;
  signedFilename?: string;
  versionCode?: string;
  contentType?: string;
  filename?: string;
  enrollmentStatus?: EnrollmentStatus;
};

export type EnrollmentSummary = {
  id: number;
  status: EnrollmentStatus;
  currentStep: EnrollmentStepId | string;
  personName?: string;
  enrollmentNumber?: string | null;
  personId?: number;
  associateId?: number;
  userId?: number;
  completedAt?: string;
  updatedAt: string;
  createdAt: string;
};

export type EnrollmentDetail = EnrollmentSummary & {
  payload: EnrollmentDraftPayload;
  documents: EnrollmentGeneratedDocument[];
  temporaryPassword?: string;
  generatedDocuments?: EnrollmentGeneratedDocument[];
  newlyGeneratedDocuments?: EnrollmentGeneratedDocument[];
};

export type EnrollmentRequiredDocument = {
  id: number;
  code: string;
  name: string;
  description?: string | null;
  templateId: number | null;
  templateName?: string | null;
  required: boolean;
  signatureRequired: boolean;
  minorOnly: boolean;
  active: boolean;
  sortOrder: number;
};

export type EnrollmentPreviewResult = {
  html: string;
  pdfBase64?: string;
  bodyHtml: string;
  templateBodyHtml: string;
};

export type EnrollmentCompleteResult = EnrollmentDetail;
