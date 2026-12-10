import { sealPassword } from "../src/lib/passwordCipher.ts";

const API = process.env.API_URL ?? "http://localhost:8080";
const suffix = process.env.E2E_SUFFIX ?? "20261210";

async function main() {
  const pass = await sealPassword("12345678");
  const login = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username: "admin",
      password: pass,
      keepLoggedIn: true,
    }),
  }).then((r) => r.json());
  const h = {
    Authorization: `Bearer ${login.token}`,
    "Content-Type": "application/json",
  };

  const cats = await fetch(`${API}/internal-agenda/categories`, { headers: h }).then(
    (r) => r.json(),
  );
  const convocacao =
    cats.find((c) => (c.name || "").toLowerCase().includes("convoca")) ?? cats[0];

  const created = await fetch(`${API}/internal-agenda/items`, {
    method: "POST",
    headers: h,
    body: JSON.stringify({}),
  }).then((r) => r.json());

  const itemId = created.id;
  const title = `E2E-B04-${suffix} browser publish`;

  await fetch(`${API}/internal-agenda/items/${itemId}`, {
    method: "PUT",
    headers: h,
    body: JSON.stringify({
      categoryId: convocacao.id,
      title,
      startsAt: "2026-12-22T22:00:00.000Z",
      venue: "Sede BCL",
      visibility: "internal",
      presenceRequired: true,
    }),
  });

  const participants = await fetch(
    `${API}/internal-agenda/items/${itemId}/participants`,
    {
      method: "PUT",
      headers: h,
      body: JSON.stringify({
        mode: "replace",
        audience: {
          roleKeys: [],
          userIds: [],
          boardMembers: false,
          associateCategoryIds: [],
        },
      }),
    },
  ).then((r) => r.json());

  const devAluno = participants.recipients?.find((r) =>
    (r.displayName || "").includes("Dev Aluno"),
  );
  const adminRecipient = participants.recipients?.find((r) =>
    (r.displayName || "").includes("Admin"),
  );

  const userIds = [devAluno?.userId, adminRecipient?.userId].filter(Boolean);
  if (userIds.length < 2) {
    const alunoLogin = await fetch(`${API}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: "dev-aluno",
        password: pass,
        keepLoggedIn: true,
      }),
    }).then((r) => r.json());
    userIds.push(alunoLogin.user?.id, login.user?.id);
  }

  await fetch(`${API}/internal-agenda/items/${itemId}/participants`, {
    method: "PUT",
    headers: h,
    body: JSON.stringify({
      mode: "replace",
      audience: {
        roleKeys: ["aluno"],
        userIds: [...new Set(userIds.map(Number).filter((n) => n > 0))],
        boardMembers: false,
        associateCategoryIds: [],
      },
    }),
  });

  await fetch(`${API}/internal-agenda/items/${itemId}/publication-draft`, {
    method: "PUT",
    headers: h,
    body: JSON.stringify({ publishOnAgenda: true }),
  });

  console.log(JSON.stringify({ itemId, title, token: login.token, user: login.user }));
}

main();