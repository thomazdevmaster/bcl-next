import { mergeEnrollmentPayload } from "@/domains/enrollments/defaults";
import type { EnrollmentRole } from "@/domains/enrollments/types";

import type { AssociateRegistrationPayload } from "./steps";

/** Corpo JSON do rascunho na API (sem confirmação de senha em texto). */
export type AssociateRegistrationDraftPayload = Omit<
  AssociateRegistrationPayload,
  "password" | "confirmPassword"
> & { password?: string };

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function committedId(
  value: unknown,
  fallback: unknown,
): string | number | null {
  const pick = (candidate: unknown) => {
    if (candidate == null || candidate === "") return null;
    if (typeof candidate === "number" && Number.isFinite(candidate) && candidate > 0) {
      return candidate;
    }
    const text = String(candidate).trim();
    if (text === "" || text === "0") return null;
    const asNumber = Number(text);
    return Number.isFinite(asNumber) ? asNumber : text;
  };
  return pick(value) ?? pick(fallback);
}

export function defaultAssociateRegistrationPayload(): AssociateRegistrationPayload {
  return {
    ...mergeEnrollmentPayload(null),
    categoryId: "",
    registeredAt: todayIso(),
    deferEnrollment: true,
    personId: null,
    userAccountCreated: false,
    password: "",
    confirmPassword: "",
  };
}

export function mergeAssociateRegistrationPayload(
  raw:
    | (Partial<AssociateRegistrationPayload> & Record<string, unknown>)
    | null
    | undefined,
): AssociateRegistrationPayload {
  const base = defaultAssociateRegistrationPayload();
  const enrollment = mergeEnrollmentPayload(raw);
  return {
    ...base,
    ...enrollment,
    categoryId:
      raw?.categoryId != null && String(raw.categoryId).trim() !== ""
        ? String(raw.categoryId)
        : base.categoryId,
    registeredAt:
      typeof raw?.registeredAt === "string" && raw.registeredAt.trim() !== ""
        ? raw.registeredAt
        : base.registeredAt,
    deferEnrollment: true,
    personId: committedId(raw?.personId, base.personId),
    associateId: (() => {
      const id = committedId(raw?.associateId, base.associateId);
      return id == null ? "" : String(id);
    })(),
    userAccountCreated: raw?.userAccountCreated === true,
    password: "",
    confirmPassword: "",
  };
}

/** Payload enviado à API (sem senhas em texto nem confirmação). */
export function associateRegistrationPayloadForApi(
  values: AssociateRegistrationPayload,
  sealedPassword?: string,
  preserveIds?: Pick<AssociateRegistrationPayload, "personId" | "associateId">,
): AssociateRegistrationDraftPayload {
  const { password: _p, confirmPassword: _c, ...rest } = values;
  const personId = committedId(rest.personId, preserveIds?.personId);
  const associateId = committedId(rest.associateId, preserveIds?.associateId);
  const body = {
    ...rest,
    personId,
    associateId: associateId == null ? "" : String(associateId),
  };
  if (sealedPassword) {
    return { ...body, password: sealedPassword };
  }
  return body;
}

export function syncAssociateUserRoles(
  isMusician: boolean,
  isStudent: boolean,
): EnrollmentRole[] {
  const roles: EnrollmentRole[] = ["socio", "amigos"];
  if (isMusician) roles.unshift("musico");
  if (isStudent) roles.unshift("aluno");
  return roles;
}

export function applyEmAdmissaoCategoryId(
  categories: { id: number | string; slug?: string }[],
): string {
  const match = categories.find(
    (item) => String(item.slug ?? "").toLowerCase() === "em-admissao",
  );
  if (match) return String(match.id);
  return "";
}