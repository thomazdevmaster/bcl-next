import crypto from "node:crypto";

const API = process.env.API_URL ?? "http://localhost:8089";
const TOKEN_KEY = "app.auth.token";

export function sealPassword(raw, jwk) {
  const key = crypto.createPublicKey({
    key: { kty: "RSA", n: jwk.n, e: jwk.e },
    format: "jwk",
  });
  return crypto
    .publicEncrypt(
      {
        key,
        padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
        oaepHash: "sha256",
      },
      Buffer.from(raw, "utf8"),
    )
    .toString("base64");
}

export async function apiLogin(username) {
  const password =
    process.env.BCL_DEMO_PASS ?? process.env.E2E_PASSWORD ?? "";
  if (!password) {
    throw new Error("Defina BCL_DEMO_PASS ou E2E_PASSWORD");
  }
  const jwkRes = await fetch(`${API}/auth/public-key`);
  if (!jwkRes.ok) throw new Error(`public-key ${jwkRes.status}`);
  const jwk = await jwkRes.json();
  const res = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username,
      password: sealPassword(password, jwk),
      keepLoggedIn: true,
    }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`login ${username}: ${res.status} ${JSON.stringify(body)}`);
  }
  const token = body.token ?? body.accessToken;
  const user = body.user ?? body;
  if (!token) throw new Error("token ausente no login");
  return { token, user };
}

/** Comando `browser` (Browser MCP) que grava sessão no localStorage da aba. */
export function browserInjectSessionCommands(baseUrl, token, user) {
  const userB64 = Buffer.from(JSON.stringify(user), "utf8").toString("base64");
  const tokenB64 = Buffer.from(token, "utf8").toString("base64");
  return `goto ${baseUrl}/
wait 500
eval "() => { const u = JSON.parse(atob('${userB64}')); const t = atob('${tokenB64}'); localStorage.setItem('app.auth.keepLoggedIn', 'true'); localStorage.setItem('app.auth.user', JSON.stringify(u)); localStorage.setItem('${TOKEN_KEY}', t); return 'session'; }"
reload
wait 1500`;
}