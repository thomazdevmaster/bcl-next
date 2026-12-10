import { sealPassword } from "../src/lib/passwordCipher.ts";

const API = process.env.API_URL ?? "http://localhost:8080";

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
  if (!login.token) {
    console.error("login failed", login);
    process.exit(1);
  }
  const h = {
    Authorization: `Bearer ${login.token}`,
    "Content-Type": "application/json",
  };

  const itemId = Number(process.env.ITEM_ID ?? 12);
  const cats = await fetch(`${API}/internal-agenda/categories`, { headers: h }).then(
    (r) => r.json(),
  );
  const cat =
    cats.find((c) => (c.name || "").includes("Apresentação")) ?? cats[0];

  for (const [label, res] of [
    [
      "update",
      await fetch(`${API}/internal-agenda/items/${itemId}`, {
        method: "PUT",
        headers: h,
        body: JSON.stringify({
          categoryId: cat.id,
          title: "E2E público notificar todos 10/12",
          startsAt: "2026-12-25T22:00:00.000Z",
          venue: "Sede BCL",
          visibility: "public",
          presenceRequired: false,
        }),
      }),
    ],
    [
      "participants",
      await fetch(`${API}/internal-agenda/items/${itemId}/participants`, {
        method: "PUT",
        headers: h,
        body: JSON.stringify({
          audience: {
            roleKeys: ["aluno", "musico", "maestro", "admin"],
            userIds: [],
            boardMembers: true,
            associateCategoryIds: [],
          },
        }),
      }),
    ],
    [
      "draft",
      await fetch(`${API}/internal-agenda/items/${itemId}/publication-draft`, {
        method: "PUT",
        headers: h,
        body: JSON.stringify({ publishOnAgenda: true }),
      }),
    ],
    [
      "publish",
      await fetch(`${API}/internal-agenda/items/${itemId}/publish`, {
        method: "POST",
        headers: h,
        body: JSON.stringify({
          publishOnAgenda: true,
          sendNotification: true,
          notificationTitle: "E2E público notificar todos 10/12",
          notificationBody: "Evento de teste E2E",
          audience: {
            roleKeys: ["aluno", "musico", "maestro", "admin"],
            userIds: [],
            boardMembers: true,
            associateCategoryIds: [],
          },
        }),
      }),
    ],
  ]) {
    const body = await res.json();
    console.log(label, res.status, JSON.stringify(body).slice(0, 200));
  }

  const notif = await fetch(`${API}/notifications?page=1&pageSize=3`, {
    headers: h,
  }).then((r) => r.json());
  console.log(
    "notifications",
    notif.items?.map((i) => `${i.type}: ${i.title}`),
  );

  const presentations = await fetch(`${API}/presentations`, { headers: h }).then(
    (r) => r.json(),
  );
  const found = presentations.find((p) =>
    p.title.includes("E2E público notificar"),
  );
  console.log("presentation", found?.id, found?.status, found?.title);

  const cancel = await fetch(`${API}/internal-agenda/items/${itemId}/cancel`, {
    method: "POST",
    headers: h,
    body: JSON.stringify({
      cancellationReason:
        "Cancelamento E2E: condições climáticas impedem o evento de teste.",
    }),
  });
  const cancelBody = await cancel.json();
  console.log("cancel", cancel.status, cancelBody.status, cancelBody.cancellationReason?.slice(0, 40));

  const notif2 = await fetch(`${API}/notifications?page=1&pageSize=5`, {
    headers: h,
  }).then((r) => r.json());
  console.log(
    "notifications after cancel",
    notif2.items?.slice(0, 3).map((i) => `${i.type}: ${i.title}`),
  );

  const presentations2 = await fetch(`${API}/presentations`, { headers: h }).then(
    (r) => r.json(),
  );
  const found2 = presentations2.find((p) => p.id === found?.id);
  console.log(
    "presentation after cancel",
    found2?.status,
    found2?.cancellationReason?.slice(0, 50),
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});