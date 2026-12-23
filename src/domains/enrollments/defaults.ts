import type { EnrollmentDraftPayload, EnrollmentRole } from "./types";

export const ENROLLMENT_SECRETARY_ROLES: EnrollmentRole[] = [
  "musico",
  "aluno",
  "socio",
  "amigos",
];

export const ENROLLMENT_EMPTY_PAYLOAD: EnrollmentDraftPayload = {
  associateId: "",
  existingPersonId: "",
  fullName: "",
  birthDate: "",
  phone: "",
  email: "",
  cpf: "",
  rg: "",
  postalCode: "",
  street: "",
  addressNumber: "",
  complement: "",
  unit: "",
  neighborhood: "",
  city: "",
  state: "",
  isMusician: false,
  isStudent: false,
  createUser: false,
  guardianId: "",
  guardianRelationship: "",
  guardian: {
    fullName: "",
    birthDate: "",
    phone: "",
    email: "",
  },
  musician: {
    section: "",
    experience: "",
    defaultVoice: "",
    ownInstrument: false,
    joinedAt: "",
    playedInstrumentId: "",
  },
  student: {
    enrollmentDate: "",
    classGroup: "",
    level: "",
  },
  username: "",
  password: "",
  confirmPassword: "",
  roles: [],
  selectedDocumentIds: [],
  documentBodyHtml: {},
};

function idAsString(value: unknown): string {
  if (value == null || value === "") return "";
  return String(value);
}

export function mergeEnrollmentPayload(
  raw: Partial<EnrollmentDraftPayload> | null | undefined,
): EnrollmentDraftPayload {
  return {
    ...ENROLLMENT_EMPTY_PAYLOAD,
    ...raw,
    associateId: idAsString(raw?.associateId),
    existingPersonId: idAsString(raw?.existingPersonId),
    guardianId: idAsString(raw?.guardianId),
    guardian: {
      ...ENROLLMENT_EMPTY_PAYLOAD.guardian,
      ...(raw?.guardian ?? {}),
    },
    musician: {
      ...ENROLLMENT_EMPTY_PAYLOAD.musician,
      ...(raw?.musician ?? {}),
    },
    student: {
      ...ENROLLMENT_EMPTY_PAYLOAD.student,
      ...(raw?.student ?? {}),
    },
    roles: Array.isArray(raw?.roles) ? raw.roles : [],
    selectedDocumentIds: Array.isArray(raw?.selectedDocumentIds)
      ? raw.selectedDocumentIds
      : [],
    documentBodyHtml: raw?.documentBodyHtml ?? {},
  };
}

export function impliedEnrollmentRoles(
  payload: Pick<EnrollmentDraftPayload, "isMusician" | "isStudent">,
): EnrollmentRole[] {
  const roles: EnrollmentRole[] = ["socio", "amigos"];
  if (payload.isMusician) roles.unshift("musico");
  if (payload.isStudent) roles.unshift("aluno");
  return roles;
}
