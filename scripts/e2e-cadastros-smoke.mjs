/**
 * Smoke de cadastros (API): signup público (menor/adulto) e contagem de pendências de vínculo.
 * Uso: API_URL=http://localhost:8089 BCL_DEMO_PASS='…' node scripts/e2e-cadastros-smoke.mjs
 */
import crypto from "node:crypto";

const API = process.env.API_URL ?? "http://localhost:8089";
const PASSWORD = process.env.BCL_DEMO_PASS ?? process.env.E2E_PASSWORD ?? "";

function sealPassword(raw, jwk) {
  const key = crypto.createPublicKey({
    key: { kty: "RSA", n: jwk.n, e: jwk.e },
    format: "jwk",
  });
  const sealed = crypto.publicEncrypt(
    {
      key,
      padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
      oaepHash: "sha256",
    },
    Buffer.from(raw, "utf8"),
  );
  return sealed.toString("base64");
}

async function jwkPublicKey() {
  const res = await fetch(`${API}/auth/public-key`);
  if (!res.ok) throw new Error(`public-key ${res.status}`);
  return res.json();
}

async function login(username) {
  if (!PASSWORD) throw new Error("Defina BCL_DEMO_PASS ou E2E_PASSWORD");
  const jwk = await jwkPublicKey();
  const res = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username,
      password: sealPassword(PASSWORD, jwk),
      keepLoggedIn: false,
    }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`login ${username}: ${res.status} ${JSON.stringify(body)}`);
  return body.token;
}

async function signup(payload) {
  const jwk = await jwkPublicKey();
  const res = await fetch(`${API}/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...payload,
      password: sealPassword(payload.password, jwk),
      acceptTerms: true,
      acceptPrivacy: true,
    }),
  });
  const body = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, body };
}

async function getPending(token) {
  const res = await fetch(`${API}/associates/guardian-links/pending-count`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`pending-count ${res.status}`);
  return body.count ?? 0;
}

const stamp = Date.now();
const results = [];

try {
  const health = await fetch(`${API}/health`);
  results.push({ step: "health", ok: health.ok, status: health.status });
} catch (error) {
  results.push({ step: "health", ok: false, error: String(error) });
}

const minor = await signup({
  username: `e2e.menor.${stamp}`,
  password: "SenhaForte1!",
  email: `e2e.menor.${stamp}@test.local`,
  firstName: "E2E",
  lastName: "Menor",
  birthDate: "2015-03-10",
  phone: "31988887777",
});
results.push({
  step: "signup_menor_sem_responsavel",
  ok: minor.ok,
  status: minor.status,
  approval: minor.body?.user?.approvalStatus ?? minor.body?.user?.status,
  error: minor.body?.error,
});

const adult = await signup({
  username: `e2e.adulto.${stamp}`,
  password: "SenhaForte1!",
  email: `e2e.adulto.${stamp}@test.local`,
  firstName: "E2E",
  lastName: "Adulto",
  birthDate: "1988-07-20",
  phone: "31988886666",
});
results.push({
  step: "signup_adulto",
  ok: adult.ok,
  status: adult.status,
  approval: adult.body?.user?.approvalStatus ?? adult.body?.user?.status,
  error: adult.body?.error,
});

const gestaoUser = process.env.E2E_LOGIN ?? "maestro";
try {
  const token = await login(gestaoUser);
  const pending = await getPending(token);
  results.push({
    step: "guardian_pending_count",
    ok: true,
    user: gestaoUser,
    count: pending,
  });
} catch (error) {
  results.push({
    step: "guardian_pending_count",
    ok: false,
    user: gestaoUser,
    error: String(error),
  });
}

const failed = results.filter((r) => r.ok === false);
console.log(JSON.stringify({ results, failed: failed.length }, null, 2));
process.exit(failed.length > 0 ? 1 : 0);