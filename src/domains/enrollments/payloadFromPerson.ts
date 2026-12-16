import { formatCpf, personFullName, type Person } from "@/domains/people/types";
import { formatPhoneNumber } from "@/domains/people/formatting";

import { ENROLLMENT_EMPTY_PAYLOAD, mergeEnrollmentPayload } from "./defaults";
import type { EnrollmentDraftPayload, EnrollmentRole } from "./types";

export function enrollmentPayloadFromPerson(
  person: Person,
): EnrollmentDraftPayload {
  const roles = (person.user?.roles ?? []).filter((role): role is EnrollmentRole =>
    ["musico", "aluno", "socio", "amigos"].includes(role),
  );
  return mergeEnrollmentPayload({
    ...ENROLLMENT_EMPTY_PAYLOAD,
    existingPersonId: String(person.id),
    fullName: personFullName(person),
    birthDate: person.birthDate ?? "",
    phone: person.phone ? formatPhoneNumber(person.phone) : "",
    email: person.email ?? "",
    cpf: person.cpf ? formatCpf(person.cpf) : "",
    rg: person.rg ?? "",
    postalCode: person.postalCode ?? "",
    street: person.street ?? "",
    addressNumber: person.addressNumber ?? "",
    complement: person.complement ?? "",
    unit: person.unit ?? "",
    neighborhood: person.neighborhood ?? "",
    city: person.city ?? "",
    state: person.state ?? "",
    isMusician: person.isMusician,
    isStudent: person.isStudent,
    createUser: Boolean(person.userId),
    guardianId: person.guardianId ? String(person.guardianId) : "",
    guardianRelationship: person.guardianRelationship ?? "",
    musician: {
      section: person.musician?.section ?? "",
      experience: person.musician?.experience ?? "",
      defaultVoice: person.musician?.defaultVoice
        ? String(person.musician.defaultVoice)
        : "",
      ownInstrument: person.musician?.ownInstrument ?? false,
      joinedAt: person.musician?.joinedAt ?? "",
      playedInstrumentId: person.musician?.playedInstrumentId
        ? String(person.musician.playedInstrumentId)
        : "",
    },
    student: {
      enrollmentDate: person.student?.enrollmentDate ?? "",
      classGroup: person.student?.classGroup ?? "",
      level: person.student?.level ? String(person.student.level) : "",
    },
    username: person.user?.username ?? "",
    roles,
  });
}
