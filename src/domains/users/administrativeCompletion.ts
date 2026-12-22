import { isValidCpf } from "@/domains/people/types";

export type AdministrativeCompletionStatus =
  "complete" | "incomplete" | "unverified";

type PersonRecord = Record<string, unknown>;

function hasOwn(record: PersonRecord, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(record, key);
}

function isRecord(value: unknown): value is PersonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasValue(value: unknown): boolean {
  return typeof value === "string" && value.trim().length > 0;
}

function hasPresentId(value: unknown): boolean {
  if (typeof value === "number" && Number.isFinite(value) && value > 0) {
    return true;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed.length > 0 && trimmed !== "0";
  }
  return false;
}

function isValidDate(value: unknown): boolean {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    return false;
  const date = new Date(`${value}T00:00:00`);
  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value &&
    date <= new Date()
  );
}

function isValidPhone(value: unknown): boolean {
  if (typeof value !== "string") return false;
  const digits = value.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 11;
}

function optionalIdDocumentStatus(
  person: Record<string, unknown>,
): AdministrativeCompletionStatus {
  if (hasOwn(person, "cpf") || hasOwn(person, "rg")) {
    const cpf =
      person.cpf == null || person.cpf === ""
        ? ""
        : String(person.cpf).trim();
    const rg =
      person.rg == null || person.rg === ""
        ? ""
        : String(person.rg).replace(/[^A-Za-z0-9]/g, "");
    if (cpf && !isValidCpf(cpf)) return "incomplete";
    if (rg && (rg.length < 5 || rg.length > 14)) return "incomplete";
    return "complete";
  }
  const value = person.document;
  if (value === null || value === undefined) return "complete";
  if (!isRecord(value)) return "unverified";
  const type =
    typeof value.type === "string" ? value.type.trim().toLowerCase() : "";
  const number =
    typeof value.number === "string" ? value.number.trim() : "";
  if (!type && !number) return "complete";
  if (!hasOwn(value, "type") || !hasOwn(value, "number")) return "unverified";
  if ((type !== "cpf" && type !== "rg") || !number) return "incomplete";
  if (type === "cpf") return isValidCpf(number) ? "complete" : "incomplete";
  const rg = number.replace(/[^A-Za-z0-9]/g, "");
  return rg.length >= 5 && rg.length <= 14 ? "complete" : "incomplete";
}

function resolvePersonNames(row: Record<string, unknown>): {
  firstName: string;
  lastName: string;
} {
  const firstName = String(row.firstName ?? "").trim();
  const lastName = String(row.lastName ?? "").trim();
  if (firstName && lastName) return { firstName, lastName };
  const fullName = String(row.fullName ?? "").trim();
  if (!fullName) return { firstName: "", lastName: "" };
  const parts = fullName.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: "", lastName: "" };
  if (parts.length === 1) return { firstName: parts[0]!, lastName: parts[0]! };
  return {
    firstName: parts[0]!,
    lastName: parts.slice(1).join(" "),
  };
}

/**
 * Complemento na listagem de associados: não exige foto, complemento, unidade/bloco
 * nem perfil aluno/músico completo (só o cadastro do sócio).
 */
export function evaluateAssociateAdministrativeCompletion(
  row: Record<string, unknown>,
): AdministrativeCompletionStatus {
  const { firstName, lastName } = resolvePersonNames(row);
  const payload = {
    firstName,
    lastName,
    birthDate: row.birthDate,
    status: row.status,
    phone: row.phone,
    cpf: row.cpf,
    rg: row.rg,
  };

  const requiredKeys = ["birthDate", "status", "phone"] as const;
  if (requiredKeys.some((key) => !hasOwn(payload, key))) return "unverified";
  if (!hasOwn(payload, "cpf") && !hasOwn(payload, "rg")) return "unverified";

  const documentResult = optionalIdDocumentStatus(payload);
  if (documentResult === "unverified") return "unverified";

  if (
    !hasValue(firstName) ||
    !hasValue(lastName) ||
    !isValidDate(payload.birthDate) ||
    (payload.status !== "active" && payload.status !== "inactive") ||
    !isValidPhone(payload.phone) ||
    documentResult === "incomplete"
  ) {
    return "incomplete";
  }

  return "complete";
}

export function enrichPersonForAdministrativeCompletion(
  person: Record<string, unknown>,
  roles?: unknown,
): Record<string, unknown> {
  const roleList = Array.isArray(roles) ? roles.map(String) : [];
  return {
    ...person,
    isStudent: Boolean(person.isStudent) || roleList.includes("aluno"),
    isMusician: Boolean(person.isMusician) || roleList.includes("musico"),
  };
}

export function evaluateAdministrativeCompletion(
  value: unknown,
): AdministrativeCompletionStatus {
  if (!isRecord(value)) return "unverified";
  const requiredKeys = [
    "firstName",
    "lastName",
    "birthDate",
    "status",
    "phone",
    "isStudent",
    "isMusician",
  ];
  if (requiredKeys.some((key) => !hasOwn(value, key))) return "unverified";
  if (
    !hasOwn(value, "document") &&
    !hasOwn(value, "cpf") &&
    !hasOwn(value, "rg")
  ) {
    return "unverified";
  }
  if (
    typeof value.isStudent !== "boolean" ||
    typeof value.isMusician !== "boolean"
  )
    return "unverified";

  const documentResult = optionalIdDocumentStatus(value);
  if (documentResult === "unverified") return documentResult;
  if (
    !hasValue(value.firstName) ||
    !hasValue(value.lastName) ||
    !isValidDate(value.birthDate) ||
    (value.status !== "active" && value.status !== "inactive") ||
    !isValidPhone(value.phone) ||
    documentResult === "incomplete"
  ) {
    return "incomplete";
  }

  if (value.isStudent) {
    if (!hasOwn(value, "student")) return "unverified";
    if (!isRecord(value.student)) return "incomplete";
    if (!hasOwn(value.student, "enrollmentDate")) return "unverified";
    if (!isValidDate(value.student.enrollmentDate)) return "incomplete";
  }

  if (value.isMusician) {
    if (!hasOwn(value, "musician")) return "unverified";
    if (!isRecord(value.musician)) return "incomplete";
    if (!hasOwn(value.musician, "section")) return "unverified";
    if (!hasValue(value.musician.section)) return "incomplete";
    if (!hasOwn(value.musician, "playedInstrumentId")) return "unverified";
    if (!hasPresentId(value.musician.playedInstrumentId)) return "incomplete";
  }

  return "complete";
}

/** Associa usuários e pessoas; conta sem vínculo válido é uma pendência. */
export function getAdministrativeCompletionStatuses(
  users: Record<string, unknown>[],
  people: unknown,
): Map<string, AdministrativeCompletionStatus> {
  const statuses = new Map<string, AdministrativeCompletionStatus>();
  if (!Array.isArray(people) || !people.every(isRecord)) {
    for (const user of users) statuses.set(String(user.id), "unverified");
    return statuses;
  }

  const peopleById = new Map<string, PersonRecord>();
  for (const person of people) {
    if (
      !hasOwn(person, "id") ||
      person.id == null ||
      String(person.id).trim() === ""
    ) {
      for (const user of users) statuses.set(String(user.id), "unverified");
      return statuses;
    }
    peopleById.set(String(person.id), person);
  }

  for (const user of users) {
    const id = String(user.id);
    if (!hasOwn(user, "personId")) {
      statuses.set(id, "unverified");
      continue;
    }
    if (user.personId == null || String(user.personId).trim() === "") {
      statuses.set(id, "incomplete");
      continue;
    }
    const person = peopleById.get(String(user.personId));
    statuses.set(
      id,
      person
        ? evaluateAdministrativeCompletion(
            enrichPersonForAdministrativeCompletion(person, user.roles),
          )
        : "incomplete",
    );
  }
  return statuses;
}
