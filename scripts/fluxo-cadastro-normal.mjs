/**
 * Simula fluxo típico: responsável + menores (signup público), vínculo na secretaria, aprovação admin.
 *
 * Uso:
 *   E2E_LOGIN=admin E2E_PASSWORD='…' node scripts/fluxo-cadastro-normal.mjs
 */
import crypto from "node:crypto";

import { apiLogin, sealPassword } from "./e2e-auth-session.mjs";

const API = process.env.API_URL ?? "http://localhost:8089";
const stamp = Date.now();

async function jwk() {
  const res = await fetch(`${API}/auth/public-key`);
  if (!res.ok) throw new Error(`public-key ${res.status}`);
  return res.json();
}

async function signupPublic(jwkKey, payload) {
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

async function authed(token, path, init = {}) {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(init.headers ?? {}),
    },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`${init.method ?? "GET"} ${path}: ${res.status} ${JSON.stringify(body)}`);
  }
  return body;
}

const address = {
  postalCode: "36010-111",
  street: "Rua Halfeld",
  number: "1200",
  complement: "Sala 1",
  unit: "—",
  neighborhood: "Centro",
  city: "Juiz de Fora",
  state: "MG",
};

const log = [];

try {
  const jwkKey = await jwk();

  const guardian = await signupPublic(jwkKey, {
    username: `fluxo.resp.${stamp}`,
    password: "SenhaForte1!",
    email: `fluxo.resp.${stamp}@test.local`,
    firstName: "Helena",
    lastName: "Responsável Simulada",
    birthDate: "1982-08-15",
    phone: "32991112233",
    ...address,
  });
  log.push({
    step: "signup_responsavel",
    userId: guardian.id,
    personId: guardian.personId,
    approval: guardian.approvalStatus,
  });

  const minorA = await signupPublic(jwkKey, {
    username: `fluxo.menor.a.${stamp}`,
    password: "SenhaForte1!",
    email: `fluxo.menor.a.${stamp}@test.local`,
    firstName: "Pedro",
    lastName: "Menor Simulado A",
    birthDate: "2013-11-20",
    phone: "32992223344",
    ...address,
  });
  const minorB = await signupPublic(jwkKey, {
    username: `fluxo.menor.b.${stamp}`,
    password: "SenhaForte1!",
    email: `fluxo.menor.b.${stamp}@test.local`,
    firstName: "Julia",
    lastName: "Menor Simulado B",
    birthDate: "2015-04-03",
    phone: "32993334455",
    ...address,
  });
  const minorC = await signupPublic(jwkKey, {
    username: `fluxo.menor.c.${stamp}`,
    password: "SenhaForte1!",
    email: `fluxo.menor.c.${stamp}@test.local`,
    firstName: "Mateus",
    lastName: "Menor Simulado C",
    birthDate: "2016-01-09",
    phone: "32994445566",
    ...address,
  });

  log.push({
    step: "signup_menores",
    count: 3,
    minors: [
      { userId: minorA.id, personId: minorA.personId, name: minorA.name },
      { userId: minorB.id, personId: minorB.personId, name: minorB.name },
      { userId: minorC.id, personId: minorC.personId, name: minorC.name },
    ],
  });

  const { token } = await apiLogin(process.env.E2E_LOGIN ?? "admin");

  const pendingBefore = await authed(token, "/associates/guardian-links/pending-count");
  log.push({ step: "pending_antes_vinculo", count: pendingBefore.count });

  await authed(token, `/users/${guardian.id}/approve`, {
    method: "POST",
    body: JSON.stringify({ roles: [] }),
  });
  log.push({ step: "aprovar_responsavel", userId: guardian.id, ok: true });

  for (const [label, minor] of [
    ["A", minorA],
    ["B", minorB],
  ]) {
    await authed(token, `/associates/guardian-links/${minor.personId}`, {
      method: "PUT",
      body: JSON.stringify({
        guardianId: guardian.personId,
        guardianRelationship: label === "A" ? "mae" : "pai",
      }),
    });
    log.push({
      step: `vincular_menor_${label}`,
      minorPersonId: minor.personId,
      guardianPersonId: guardian.personId,
    });
  }

  const links = await authed(token, "/associates/guardian-links");
  log.push({
    step: "lista_vinculos",
    total: links.length,
    novos: links.filter((r) =>
      [minorA.personId, minorB.personId].includes(r.minorPersonId),
    ),
  });

  for (const minor of [minorA, minorB, minorC]) {
    const approved = await authed(token, `/users/${minor.id}/approve`, {
      method: "POST",
      body: JSON.stringify({ roles: [] }),
    });
    log.push({
      step: "aprovar_menor",
      userId: minor.id,
      personId: minor.personId,
      name: minor.name,
      roles: approved.roles,
      approvalStatus: approved.approvalStatus,
      vinculado: minor.id !== minorC.id,
    });
  }

  await authed(token, `/associates/guardian-links/${minorC.personId}`, {
    method: "PUT",
    body: JSON.stringify({
      guardianId: guardian.personId,
      guardianRelationship: "tutor_legal",
    }),
  });
  const minorCAfter = await authed(token, `/users/${minorC.id}`);
  log.push({
    step: "vincular_menor_C_depois_aprovar",
    minorPersonId: minorC.personId,
    roles: minorCAfter.roles,
    approvalStatus: minorCAfter.approvalStatus,
  });

  const pendingAfter = await authed(token, "/associates/guardian-links/pending-count");
  log.push({ step: "pending_depois", count: pendingAfter.count });

  console.log(JSON.stringify({ ok: true, stamp, log }, null, 2));
} catch (error) {
  console.log(JSON.stringify({ ok: false, stamp, error: String(error), log }, null, 2));
  process.exit(1);
}