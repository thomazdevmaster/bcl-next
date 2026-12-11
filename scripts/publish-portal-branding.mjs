/**
 * Envia ícone/capa e publica a home (dev/local).
 * Uso: node scripts/publish-portal-branding.mjs <icon.png> <cover.jpg>
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const API = process.env.API_URL?.replace(/\/$/, "") || "http://127.0.0.1:8080";
const USER = process.env.BCL_USER || "dev-maestro";
const PASS = process.env.BCL_PASSWORD || "12345678";

async function sealPassword(rawPassword) {
  const jwk = await fetch(`${API}/auth/public-key`).then((r) => r.json());
  const plain = new TextEncoder().encode(rawPassword);
  const key = await crypto.subtle.importKey(
    "jwk",
    { kty: "RSA", n: jwk.n, e: jwk.e, alg: "RSA-OAEP-256", ext: true },
    { name: "RSA-OAEP", hash: "SHA-256" },
    false,
    ["encrypt"],
  );
  const sealed = await crypto.subtle.encrypt({ name: "RSA-OAEP" }, key, plain);
  return Buffer.from(sealed).toString("base64");
}

async function login() {
  const password = await sealPassword(PASS);
  const response = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: USER, password, keepLoggedIn: false }),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(body.error || `Login falhou (${response.status})`);
  }
  return body.token;
}

async function upload(token, filePath) {
  const form = new FormData();
  const buffer = fs.readFileSync(filePath);
  const name = path.basename(filePath);
  const type = name.endsWith(".png")
    ? "image/png"
    : name.endsWith(".webp")
      ? "image/webp"
      : "image/jpeg";
  form.append("file", new Blob([buffer], { type }), name);
  const response = await fetch(`${API}/uploads`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || !body.url) {
    throw new Error(body.error || `Upload falhou (${response.status})`);
  }
  return body.url;
}

const iconPath = process.argv[2];
const coverPath = process.argv[3];
if (!iconPath || !coverPath) {
  console.error(
    "Uso: node scripts/publish-portal-branding.mjs <icon.png> <cover.jpg>",
  );
  process.exit(1);
}

const token = await login();
console.log(`Login OK (${USER})`);

const iconUrl = await upload(token, iconPath);
const coverUrl = await upload(token, coverPath);
console.log("Ícone:", iconUrl);
console.log("Capa:", coverUrl);

const homeResponse = await fetch(`${API}/homepage/home`, {
  headers: { Authorization: `Bearer ${token}` },
});
const doc = await homeResponse.json();
doc.branding = {
  ...(doc.branding || {}),
  appIconSource: "custom",
  appIconCustomUrl: iconUrl,
  coverSource: "custom",
  coverCustomUrl: coverUrl,
};
for (const section of doc.sections || []) {
  if (section.type === "hero") {
    section.imageUrl = coverUrl;
    break;
  }
}
doc.updatedAt = new Date().toISOString();

const saveResponse = await fetch(`${API}/homepage/home`, {
  method: "PUT",
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify(doc),
});
const saved = await saveResponse.json().catch(() => ({}));
if (!saveResponse.ok) {
  throw new Error(saved.error || `Salvar home falhou (${saveResponse.status})`);
}

console.log(
  "Home publicada — revisão",
  saved.branding?.publishedRevision,
  "| capa:",
  saved.branding?.published?.coverUrl,
);
console.log(
  "Verifique http://localhost:3000/ (capa via",
  `/share-files/${coverUrl.split("/files/")[1]})`,
);