/**
 * Roteiro manual do usuário via API + checagens do assistente.
 * Uso: API_URL=http://localhost:8080 node scripts/e2e-poll-vote-flow.mjs
 */
import crypto from "node:crypto";

const API = process.env.API_URL ?? "http://localhost:8080";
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
  if (!res.ok) throw new Error(`login ${username}: ${res.status} ${JSON.stringify(body)}`);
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
    const err = new Error(`${method} ${path} → ${res.status}: ${text.slice(0, 400)}`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

function choiceQuestion(i, { secret, required, text = false }) {
  if (text) {
    return {
      title: `P${i} texto`,
      question: `Pergunta ${i} aberta ${required ? "obrigatória" : "opcional"}`,
      secretBallot: secret,
      responseRequired: required,
      answerKind: "text",
    };
  }
  return {
    title: `P${i} escolha`,
    question: `Pergunta ${i} múltipla ${required ? "obrigatória" : "opcional"}`,
    secretBallot: secret,
    responseRequired: required,
    answerKind: "choice",
    selectionMode: "single",
    options: [{ label: "Sim" }, { label: "Não" }],
  };
}

async function createEvent(adminToken, title, allowVoteChange) {
  const ev = await api(adminToken, "POST", "/poll-events", {
    title,
    description: `E2E ${Date.now()}`,
    allowVoteChange,
  });
  return ev.id;
}

async function addQuestion(adminToken, eventId, payload) {
  const q = await api(adminToken, "POST", `/poll-events/${eventId}/questions`, payload);
  return q.id;
}

async function setAudience(adminToken, eventId, userId) {
  await api(adminToken, "PUT", `/poll-events/${eventId}/audience`, {
    audience: {
      roleKeys: [],
      userIds: [userId],
      boardMembers: false,
      associateCategoryIds: [],
    },
  });
}

async function publishAll(adminToken, eventId, pollIds) {
  await api(adminToken, "POST", `/poll-events/${eventId}/publish`, {
    pollIds,
    sendNotification: true,
    notificationTitle: "Nova enquete",
    notificationBody: "Participe da votação",
  });
}

async function firstOptionId(adminToken, pollId) {
  const p = await api(adminToken, "GET", `/polls/${pollId}`);
  return p.options[0].id;
}

async function assertStep(label, fn) {
  try {
    await fn();
    console.log(`✓ ${label}`);
    return true;
  } catch (e) {
    console.error(`✗ ${label}`);
    console.error(e.message ?? e);
    return false;
  }
}

async function main() {
  console.log(`API: ${API}`);
  const admin = await login("admin");
  const musico = await login("dev-musico");
  const musicoId = musico.user.id;
  console.log(`Admin id=${admin.user.id}, dev-musico id=${musicoId}`);

  const suffix = Date.now();
  const eventAllowId = await createEvent(
    admin.token,
    `E2E com alteração ${suffix}`,
    true,
  );
  const eventNoChangeId = await createEvent(
    admin.token,
    `E2E sem alteração ${suffix}`,
    false,
  );

  const specs = [
    choiceQuestion(1, { secret: false, required: true }),
    choiceQuestion(2, { secret: true, required: true }),
    choiceQuestion(3, { secret: false, required: false }),
    choiceQuestion(4, { secret: true, required: false, text: true }),
  ];

  const pollIdsAllow = [];
  const pollIdsNo = [];
  for (const spec of specs) {
    pollIdsAllow.push(await addQuestion(admin.token, eventAllowId, spec));
    pollIdsNo.push(await addQuestion(admin.token, eventNoChangeId, spec));
  }

  await setAudience(admin.token, eventAllowId, musicoId);
  await setAudience(admin.token, eventNoChangeId, musicoId);
  await publishAll(admin.token, eventAllowId, pollIdsAllow);
  await publishAll(admin.token, eventNoChangeId, pollIdsNo);

  console.log(`Evento com alteração: ${eventAllowId}, perguntas: ${pollIdsAllow.join(",")}`);
  console.log(`Evento sem alteração: ${eventNoChangeId}`);
  console.log(`UI: http://localhost:3000/enquetes/eventos/${eventAllowId}`);

  if (process.env.SETUP_ONLY === "1") {
    console.log("SETUP_ONLY — dados criados, fluxo do músico não executado.");
    process.exit(0);
  }

  const m = musico.token;
  const p1 = pollIdsAllow[0];
  const p2 = pollIdsAllow[1];
  const p3 = pollIdsAllow[2];
  const opt1 = await firstOptionId(admin.token, p1);
  const opt2 = await firstOptionId(admin.token, p2);

  let ok = true;

  ok &&= await assertStep("6–7 salvar perguntas 1 e 2 (simula sair/voltar depois)", async () => {
    await api(m, "POST", `/polls/${p1}/ballot`, { optionIds: [opt1] });
    await api(m, "POST", `/polls/${p2}/ballot`, { optionIds: [opt2] });
  });

  ok &&= await assertStep("8 simulação UI: retomar na pergunta 3 após sair", async () => {
    const ballots = await Promise.all(
      pollIdsAllow.map((id) => api(m, "GET", `/polls/${id}/ballot`)),
    );
    const saved = pollIdsAllow.filter((_, i) => {
      const v = ballots[i].myVote;
      return v && (v.ballotStatus === "saved" || v.optionIds?.length);
    });
    if (saved.length !== 2) throw new Error(`esperava 2 salvas, got ${saved.length}`);
    const resume = pollIdsAllow.findIndex((id) => !saved.includes(id));
    if (resume !== 2) throw new Error(`resume index ${resume}, esperava 2`);
  });

  ok &&= await assertStep("8b avançar pergunta 3 opcional vazia (API skip / vazio)", async () => {
    const ballot = await api(m, "GET", `/polls/${p3}/ballot`);
    if (!ballot.myVote) {
      await api(m, "POST", `/polls/${p3}/ballot`, { optionIds: [] });
    }
  });

  ok &&= await assertStep("Resume: showcase + ballots 1–2 salvos", async () => {
    const showcase = await api(m, "GET", `/poll-events/${eventAllowId}/showcase`);
    const b1 = await api(m, "GET", `/polls/${p1}/ballot`);
    const b2 = await api(m, "GET", `/polls/${p2}/ballot`);
    if (b1.myVote?.ballotStatus !== "saved") throw new Error("P1 não saved");
    if (b2.myVote?.ballotStatus !== "saved") throw new Error("P2 não saved");
    if (showcase.status !== "active") throw new Error("evento não active");
  });

  ok &&= await assertStep("8c re-salvar P2 sem alterar (mesma opção)", async () => {
    await api(m, "POST", `/polls/${p2}/ballot`, { optionIds: [opt2] });
  });

  ok &&= await assertStep("9 alterar P1 e salvar", async () => {
    const optNo = (await api(admin.token, "GET", `/polls/${p1}`)).options[1].id;
    await api(m, "POST", `/polls/${p1}/ballot`, { optionIds: [optNo] });
  });

  ok &&= await assertStep("10 enviar votos (obrigatórias ok)", async () => {
    await api(m, "POST", `/poll-events/${eventAllowId}/submit`, {});
    const showcase = await api(m, "GET", `/poll-events/${eventAllowId}/showcase`);
    if (!showcase.votesSubmitted) throw new Error("votesSubmitted false");
  });

  ok &&= await assertStep("11 alterar após envio (com allowVoteChange)", async () => {
    await api(m, "POST", `/polls/${p1}/ballot`, { optionIds: [opt1] });
    await api(m, "POST", `/poll-events/${eventAllowId}/submit`, {});
  });

  ok &&= await assertStep("11b bloqueio sem allowVoteChange", async () => {
    const np1 = pollIdsNo[0];
    const nopt = await firstOptionId(admin.token, np1);
    await api(m, "POST", `/polls/${np1}/ballot`, { optionIds: [nopt] });
    const np2 = pollIdsNo[1];
    const nopt2 = await firstOptionId(admin.token, np2);
    await api(m, "POST", `/polls/${np2}/ballot`, { optionIds: [nopt2] });
    await api(m, "POST", `/poll-events/${eventNoChangeId}/submit`, {});
    try {
      await api(m, "POST", `/polls/${np1}/ballot`, { optionIds: [nopt2] });
      throw new Error("esperava 409 ao alterar");
    } catch (e) {
      if (e.status !== 409) throw e;
    }
  });

  console.log(ok ? "\nE2E API: SUCESSO" : "\nE2E API: FALHOU");
  console.log(`UI: http://localhost:3000/enquetes/eventos/${eventAllowId}`);
  process.exit(ok ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});