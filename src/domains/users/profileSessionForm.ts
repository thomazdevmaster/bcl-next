import type { SessionUser } from "@/contexts/AuthContext";
import { structuredAddressFromRecord } from "@/domains/people/structuredAddress";
import { formatCpf, formatRg } from "@/domains/people/types";
import { hasOpenSignupPendency } from "@/domains/users/signupResubmit";
import { formatPhoneNumber } from "@/lib/formatPhone";
import { apiFetch } from "@/lib/api";

export type ProfileCorrectionPerson = Record<string, unknown>;

function documentNumberFromPerson(
  person: ProfileCorrectionPerson,
  type: "cpf" | "rg",
): string {
  const direct = person[type];
  if (typeof direct === "string" && direct.trim()) {
    return direct;
  }
  const document = person.document;
  if (!document || typeof document !== "object") return "";
  const doc = document as Record<string, unknown>;
  if (doc.type === type && typeof doc.number === "string") {
    return doc.number;
  }
  return "";
}

function birthDateFromPerson(
  user: SessionUser,
  person: ProfileCorrectionPerson | null | undefined,
): string {
  const fromPerson = person?.birthDate;
  if (typeof fromPerson === "string" && fromPerson.trim()) {
    return fromPerson.trim();
  }
  return user.birthDate?.trim() ?? "";
}

export function buildProfileFormFromSession(
  user: SessionUser,
  person?: ProfileCorrectionPerson | null,
): {
  name: string;
  email: string;
  phone: string;
  pictureUrl: string;
  birthDate: string;
  cpf: string;
  rg: string;
} & ReturnType<typeof structuredAddressFromRecord> {
  const mergedRecord: Record<string, unknown> = {
    ...(user as unknown as Record<string, unknown>),
    ...(person ?? {}),
  };
  const structured = structuredAddressFromRecord(mergedRecord);
  const cpfRaw = documentNumberFromPerson(mergedRecord, "cpf");
  const rgRaw = documentNumberFromPerson(mergedRecord, "rg");
  return {
    name: user.name ?? "",
    email: user.email ?? "",
    phone: user.phone ? formatPhoneNumber(user.phone) : "",
    pictureUrl: user.pictureUrl ?? "",
    birthDate: birthDateFromPerson(user, person ?? undefined),
    cpf: cpfRaw ? formatCpf(cpfRaw) : "",
    rg: rgRaw ? formatRg(rgRaw) : "",
    ...structured,
  };
}

export async function fetchProfileCorrectionPerson(): Promise<ProfileCorrectionPerson> {
  return apiFetch<ProfileCorrectionPerson>("/auth/me/person");
}

/** Chave estável para carregar dados de correção uma vez por conta/pendência. */
export function profileCorrectionLoadKey(user: SessionUser): string {
  const pendency = hasOpenSignupPendency(user) ? (user.signupPendencyMessage ?? "") : "";
  return `${user.id}|${user.approvalStatus ?? ""}|${pendency}`;
}

/** Atualiza a sessão com campos de pessoa que `/auth/me` pode ainda não espelhar. */
export function personToSessionUserPatch(
  person: ProfileCorrectionPerson,
): Partial<SessionUser> {
  const structured = structuredAddressFromRecord(person);
  const cpfRaw = documentNumberFromPerson(person, "cpf");
  const rgRaw = documentNumberFromPerson(person, "rg");
  const birth =
    typeof person.birthDate === "string" && person.birthDate.trim()
      ? person.birthDate.trim()
      : null;
  return {
    birthDate: birth,
    cpf: cpfRaw || null,
    rg: rgRaw || null,
    postalCode: structured.postalCode || null,
    street: structured.street || null,
    addressNumber: structured.addressNumber || null,
    complement: structured.complement || null,
    unit: structured.unit || null,
    neighborhood: structured.neighborhood || null,
    city: structured.city || null,
    state: structured.state || null,
  };
}