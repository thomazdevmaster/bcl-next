import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { getApiUrl } from "../src/config/environment.ts";
import { sealPassword } from "../src/lib/passwordCipher.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const API = getApiUrl();

async function login(identifier: string, password: string): Promise<string> {
  const sealed = await sealPassword(password);
  const response = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: identifier, password: sealed, keepLoggedIn: true }),
  });
  if (!response.ok) {
    throw new Error(`Login ${identifier} falhou: ${response.status} ${await response.text()}`);
  }
  const payload = (await response.json()) as { token: string };
  return payload.token;
}

async function api<T>(
  token: string,
  route: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(`${API}${route}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`${init?.method ?? "GET"} ${route} → ${response.status}: ${text}`);
  }
  return text ? (JSON.parse(text) as T) : (undefined as T);
}

async function upload(token: string, filePath: string): Promise<string> {
  const body = new FormData();
  body.append("file", new Blob([fs.readFileSync(filePath)]), path.basename(filePath));
  const response = await fetch(`${API}/uploads`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body,
  });
  const payload = (await response.json()) as { url?: string; error?: string };
  if (!response.ok || !payload.url) {
    throw new Error(`Upload falhou: ${response.status} ${JSON.stringify(payload)}`);
  }
  return payload.url;
}

type Story = { id: number; status: string; slug?: string | null; title: string };

const unique = Date.now();
const title = `Relato E2E ${unique}`;

const img1 = path.join(__dirname, "../public/assets/logo.png");
const img2 = path.join(__dirname, "../public/imgs/pix-doacao.png");

let pessoa = await login("pessoa.pessoa", "12345678");
const url1 = await upload(pessoa, img1);
const url2 = await upload(pessoa, img2);

const created = await api<Story>(pessoa, "/me/community-stories", {
  method: "POST",
  body: JSON.stringify({
    title,
    excerpt: "Fui a um concerto da banda e me emocionei com a música na praça.",
    body:
      "Desde pequeno ouço os ensaios e naquele dia pude estar perto do palco. " +
      "A Carmelitana marcou minha infância em Luminárias.",
    displayMode: "initials",
    imageRightsAccepted: true,
    editorialAccepted: true,
    blocks: [
      { id: "p1", type: "image", src: url1, alt: title, caption: "", size: "medium" },
      { id: "p2", type: "image", src: url2, alt: title, caption: "", size: "medium" },
    ],
  }),
});
await api(pessoa, `/me/community-stories/${created.id}/submit`, { method: "POST" });
console.log("1 OK: relato enviado com 2 imagens — id", created.id);

let admin = await login("admin", "12345678");
await api(admin, `/community-stories/${created.id}/request-author-correction`, {
  method: "POST",
  body: JSON.stringify({
    message: "Inclua o nome do evento e o ano em que aconteceu, por favor.",
  }),
});
console.log("2 OK: admin pediu correção");

pessoa = await login("pessoa.pessoa", "12345678");
await api(pessoa, `/me/community-stories/${created.id}`, {
  method: "PATCH",
  body: JSON.stringify({
    body:
      "Desde pequeno ouço os ensaios e naquele dia pude estar perto do palco (Concerto de 2024 na praça). " +
      "A Carmelitana marcou minha infância em Luminárias.",
  }),
});
await api(pessoa, `/me/community-stories/${created.id}/submit`, { method: "POST" });
console.log("3 OK: pessoa corrigiu e reenviou");

admin = await login("admin", "12345678");
await api(admin, `/community-stories/${created.id}`, {
  method: "PATCH",
  body: JSON.stringify({
    curatedSnapshot: {
      title: created.title,
      excerpt: created.excerpt,
      blocks: [],
    },
  }),
});
const storyAfter = await api<{
  curatedSnapshot: { blocks?: unknown[] };
}>(admin, `/community-stories/${created.id}`);
const blocks = storyAfter.curatedSnapshot?.blocks ?? [];
await api(admin, `/community-stories/${created.id}`, {
  method: "PATCH",
  body: JSON.stringify({
    curatedSnapshot: {
      title: `${title} — revisado`,
      excerpt: "Relato emocionante de quem cresceu ouvindo a banda na praça (2024).",
      blocks,
    },
  }),
});
await api(admin, `/community-stories/${created.id}/send-for-author-approval`, {
  method: "POST",
});
console.log("4 OK: admin revisou e enviou para aprovação");

pessoa = await login("pessoa.pessoa", "12345678");
const published = await api<Story>(
  pessoa,
  `/me/community-stories/${created.id}/approve-publication`,
  { method: "POST" },
);
console.log("5 OK: pessoa autorizou publicação — slug", published.slug);

const publicOne = await fetch(
  `${API}/community-stories/public/${encodeURIComponent(published.slug ?? "")}`,
);
if (!publicOne.ok) {
  throw new Error(`Público não encontrou relato: ${publicOne.status}`);
}
console.log("6 OK: relato visível em /community-stories/public");