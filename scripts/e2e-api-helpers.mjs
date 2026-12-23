import { sealPassword } from "./e2e-auth-session.mjs";

export const API = process.env.API_URL ?? "http://localhost:8089";

export const ADDRESS_MG = {
  postalCode: "36010-111",
  street: "Rua Halfeld",
  number: "1200",
  complement: "Sala 1",
  unit: "—",
  neighborhood: "Centro",
  city: "Juiz de Fora",
  state: "MG",
};

export async function fetchJwk() {
  const res = await fetch(`${API}/auth/public-key`);
  if (!res.ok) throw new Error(`public-key ${res.status}`);
  return res.json();
}

export async function authed(token, path, init = {}) {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(init.headers ?? {}),
    },
  });
  const text = await res.text();
  let body = {};
  try {
    body = text ? JSON.parse(text) : {};
  } catch {
    body = { raw: text };
  }
  if (!res.ok) {
    throw new Error(`${init.method ?? "GET"} ${path}: ${res.status} ${JSON.stringify(body)}`);
  }
  return body;
}

export async function signupPublic(jwkKey, payload) {
  const res = await fetch(`${API}/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...payload,
      password: sealPassword(payload.password, jwkKey),
      acceptTerms: true,
      acceptPrivacy: true,
    }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`signup ${payload.username}: ${res.status} ${JSON.stringify(body)}`);
  }
  return body.user ?? body;
}

/** CPF válido só para ambiente de teste local. */
export function testCpfFromStamp(stamp) {
  const digits = String(stamp).replace(/\D/g, "").padStart(9, "0").slice(-9);
  const base = digits.split("").map((d) => Number(d));
  const w1 = [10, 9, 8, 7, 6, 5, 4, 3, 2];
  const w2 = [11, 10, 9, 8, 7, 6, 5, 4, 3, 2];
  let s = 0;
  for (let i = 0; i < 9; i += 1) s += base[i] * w1[i];
  let d1 = (s * 10) % 11;
  if (d1 === 10) d1 = 0;
  s = 0;
  const d12 = [...base, d1];
  for (let i = 0; i < 10; i += 1) s += d12[i] * w2[i];
  let d2 = (s * 10) % 11;
  if (d2 === 10) d2 = 0;
  return `${digits}${d1}${d2}`;
}

export function secretaryPayload(stamp, overrides = {}) {
  return {
    categoryId: "7",
    registeredAt: new Date().toISOString().slice(0, 10),
    deferEnrollment: true,
    fullName: `Sec E2E ${stamp}`,
    birthDate: "2014-03-15",
    phone: "32997778899",
    email: `sec.e2e.${stamp}@test.local`,
    cpf: testCpfFromStamp(stamp),
    rg: "",
    postalCode: ADDRESS_MG.postalCode,
    street: ADDRESS_MG.street,
    addressNumber: ADDRESS_MG.number,
    complement: ADDRESS_MG.complement,
    unit: ADDRESS_MG.unit,
    neighborhood: ADDRESS_MG.neighborhood,
    city: ADDRESS_MG.city,
    state: ADDRESS_MG.state,
    isMusician: false,
    isStudent: true,
    createUser: true,
    guardianId: "",
    guardianRelationship: "",
    guardian: { fullName: "", birthDate: "", phone: "", email: "" },
    username: `sec.e2e.${stamp}`,
    roles: ["aluno", "socio", "amigos"],
    selectedDocumentIds: [],
    documentBodyHtml: {},
    associateId: "",
    existingPersonId: "",
    musician: {
      section: "",
      experience: "",
      defaultVoice: "",
      ownInstrument: false,
      joinedAt: "",
      playedInstrumentId: "",
    },
    student: {
      enrollmentDate: new Date().toISOString().slice(0, 10),
      classGroup: "Iniciante",
      level: "1",
    },
    ...overrides,
  };
}