/**
 * Valida notificações de enquete: uma por evento na publicação e ao revelar resultados.
 * Uso: API_URL=http://127.0.0.1:8080 node scripts/e2e-poll-notifications.mjs
 */
import crypto from "node:crypto";

const API = process.env.API_URL ?? "http://127.0.0.1:8080";
const PASSWORD = process.env.E2E_PASSWORD ?? "12345678";

async function jwkPublicKey() {
  const res = await fetch(`${API}/auth/public-key`);
  if (!res.ok) throw new Error(`public-key ${res.status}`);
  return res.json();
}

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

async function login(username) {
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
  if (!res.ok) {
    throw new Error(`login ${username}: ${res.status} ${JSON.stringify(body)}`);
  }
  return { token: body.token, user: body.user };
}

async function api(token, method, path, body) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: body != null ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!res.ok) {
    throw new Error(`${method} ${path} → ${res.status}: ${text.slice(0, 500)}`);
  }
  return data;
}

async function listNotifications(token, limit = 80) {
  const page = await api(token, "GET", `/notifications?limit=${limit}`);
  return page.items ?? [];
}

function ofType(items, type) {
  return items.filter((item) => item.type === type);
}

function matchingTitle(items, title) {
  return items.filter((item) => item.title === title);
}

async function main() {
  console.log(`API: ${API}`);
  const admin = await login("admin");
  const musico = await login("dev-musico");
  const musicoId = musico.user.id;
  const stamp = Date.now();
  const eventTitle = `E2E notificações ${stamp}`;
  const publishTitle = `E2E notif publicar ${stamp}`;

  const before = await listNotifications(musico.token);
  const beforePublishIds = new Set(
    ofType(before, "poll_published").map((n) => n.id),
  );

  const eventId = (
    await api(admin.token, "POST", "/poll-events", {
      title: eventTitle,
      description: "Quatro perguntas, uma notificação",
      allowVoteChange: false,
    })
  ).id;

  const pollIds = [];
  for (let i = 1; i <= 4; i++) {
    const q = await api(admin.token, "POST", `/poll-events/${eventId}/questions`, {
      title: `P${i}`,
      question: `Pergunta ${i}?`,
      secretBallot: false,
      responseRequired: false,
      answerKind: "choice",
      selectionMode: "single",
      options: [{ label: "A" }, { label: "B" }],
    });
    pollIds.push(q.id);
  }

  await api(admin.token, "PUT", `/poll-events/${eventId}/audience`, {
    audience: {
      roleKeys: [],
      userIds: [musicoId],
      boardMembers: false,
      associateCategoryIds: [],
    },
  });

  await api(admin.token, "POST", `/poll-events/${eventId}/publish`, {
    pollIds,
    sendNotification: true,
    notificationTitle: publishTitle,
    notificationBody: `Corpo publicação ${stamp}`,
  });

  const afterPublish = await listNotifications(musico.token);
  const newPublished = ofType(afterPublish, "poll_published").filter(
    (n) => !beforePublishIds.has(n.id),
  );
  const byTitle = matchingTitle(newPublished, publishTitle);

  console.log(
    `Publicação: ${pollIds.length} perguntas → ${byTitle.length} notificação(ões) novas com título exato`,
  );

  if (byTitle.length !== 1) {
    console.error("Esperava 1 notificação poll_published; recebidas:", byTitle);
    process.exit(1);
  }

  const pub = byTitle[0];
  const expectedUrl = `/enquetes/eventos/${eventId}`;
  if (pub.targetUrl !== expectedUrl) {
    console.error(`targetUrl: ${pub.targetUrl}, esperado ${expectedUrl}`);
    process.exit(1);
  }
  const payloadEventId = pub.payload?.pollEventId ?? pub.payload?.eventId;
  if (Number(payloadEventId) !== eventId) {
    console.error("payload pollEventId ausente ou incorreto:", pub.payload);
    process.exit(1);
  }
  console.log("✓ Publicação: uma notificação, link do evento, pollEventId no payload");

  const beforeResultsIds = new Set(
    ofType(afterPublish, "poll_results_available").map((n) => n.id),
  );

  await api(admin.token, "POST", `/poll-events/${eventId}/close`, {
    publishResults: false,
    acknowledgeIncomplete: true,
    markMissingAsAbstained: true,
  });

  await api(admin.token, "POST", `/poll-events/${eventId}/reveal-results`, {
    acknowledgeIncomplete: true,
    markMissingAsAbstained: true,
  });

  const afterReveal = await listNotifications(musico.token);
  const newResults = ofType(afterReveal, "poll_results_available").filter(
    (n) => !beforeResultsIds.has(n.id),
  );
  const resultsForEvent = newResults.filter(
    (n) =>
      n.targetUrl === expectedUrl &&
      Number(n.payload?.pollEventId ?? n.payload?.eventId) === eventId,
  );

  console.log(
    `Resultados: ${pollIds.length} perguntas reveladas → ${resultsForEvent.length} notificação(ões) novas`,
  );

  if (resultsForEvent.length !== 1) {
    console.error(
      "Esperava 1 notificação poll_results_available; recebidas:",
      resultsForEvent,
    );
    process.exit(1);
  }

  const res = resultsForEvent[0];
  if (res.title !== eventTitle) {
    console.error(`título resultados: ${res.title}, esperado ${eventTitle}`);
    process.exit(1);
  }

  console.log("✓ Resultados: uma notificação, link do evento");

  const showcase = await api(musico.token, "GET", `/poll-events/${eventId}/showcase`);
  if (showcase.status !== "completed") {
    throw new Error(`showcase status ${showcase.status}`);
  }
  const withResults = (showcase.pollResults ?? []).filter((q) => q.results);
  if (withResults.length !== pollIds.length) {
    throw new Error(
      `showcase: esperava ${pollIds.length} com results, got ${withResults.length}`,
    );
  }
  if (showcase.participation != null) {
    throw new Error("participação na vitrine não deve ir ao participante");
  }
  console.log("✓ Participante abre vitrine/resultados sem erro 403");

  console.log(`\nE2E notificações: SUCESSO (evento ${eventId})`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});