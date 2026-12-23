import { apiLogin, sealPassword } from "./e2e-auth-session.mjs";

const API = process.env.API_URL ?? "http://localhost:8089";
const stamp = Date.now();
const { token } = await apiLogin("admin");
const jwk = await (await fetch(`${API}/auth/public-key`)).json();
const h = {
  Authorization: `Bearer ${token}`,
  "Content-Type": "application/json",
};

function payload(st, overrides = {}) {
  return {
    categoryId: "7",
    registeredAt: "2026-12-23",
    deferEnrollment: true,
    fullName: `Sec Menor ${st}`,
    birthDate: "2014-06-01",
    phone: "32995556677",
    email: `sec.m.${st}@test.local`,
    cpf: "",
    rg: "",
    postalCode: "36010-111",
    street: "Rua Halfeld",
    addressNumber: "100",
    complement: "",
    unit: "",
    neighborhood: "Centro",
    city: "Juiz de Fora",
    state: "MG",
    isMusician: false,
    isStudent: false,
    createUser: false,
    guardianId: "",
    guardianRelationship: "",
    guardian: { fullName: "", birthDate: "", phone: "", email: "" },
    username: "",
    roles: [],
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
    student: { enrollmentDate: "", classGroup: "", level: "" },
    ...overrides,
  };
}

const draftRes = await fetch(`${API}/associate-registrations`, {
  method: "POST",
  headers: h,
  body: JSON.stringify({ currentStep: "personal", payload: payload(stamp) }),
});
const draftText = await draftRes.text();
console.log("create", draftRes.status, draftText.slice(0, 120));
const draft = JSON.parse(draftText);
const id = draft.id;
if (!id) process.exit(1);

const cp = await fetch(`${API}/associate-registrations/${id}/commit-personal`, {
  method: "POST",
  headers: h,
  body: JSON.stringify({ payload: payload(stamp) }),
});
console.log("commit-personal", cp.status, await cp.text());

const d2 = await (await fetch(`${API}/associate-registrations/${id}`, { headers: h })).json();
const pl = {
  ...d2.payload,
  createUser: true,
  username: `sec.m.${stamp}`,
  password: sealPassword("SenhaForte1!", jwk),
  roles: ["socio", "amigos"],
};
const cpr = await fetch(`${API}/associate-registrations/${id}/commit-profiles`, {
  method: "POST",
  headers: h,
  body: JSON.stringify({ payload: pl }),
});
console.log("commit-profiles", cpr.status, await cpr.text());

const sub = await fetch(`${API}/associate-registrations/${id}/submit`, {
  method: "POST",
  headers: h,
});
console.log("submit", sub.status, await sub.text());