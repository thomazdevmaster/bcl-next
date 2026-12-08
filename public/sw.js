/* Service worker para Web Push da BCL */

self.addEventListener("push", (event) => {
  let payload = {
    title: "Banda Carmelitana",
    body: "Você tem um novo aviso.",
    url: "/",
    tag: "bcl",
  };
  try {
    if (event.data) {
      const parsed = event.data.json();
      if (parsed && typeof parsed === "object") {
        payload = { ...payload, ...parsed };
      }
    }
  } catch {
    /* mantém payload padrão */
  }

  const title =
    typeof payload.title === "string" && payload.title.trim()
      ? payload.title.trim()
      : payload.title;
  const body =
    typeof payload.body === "string" && payload.body.trim()
      ? payload.body.trim()
      : payload.body;
  const url = typeof payload.url === "string" ? payload.url : "/";
  const tag =
    typeof payload.tag === "string" && payload.tag.trim()
      ? payload.tag.trim()
      : "bcl";

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      tag,
      icon: "/imgs/avatar-default.svg",
      badge: "/imgs/avatar-default.svg",
      data: { url },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const rawUrl = event.notification.data?.url;
  const targetUrl =
    typeof rawUrl === "string" && rawUrl.trim() ? rawUrl.trim() : "/";

  event.waitUntil(
    (async () => {
      const absolute =
        targetUrl.startsWith("http://") || targetUrl.startsWith("https://")
          ? targetUrl
          : new URL(targetUrl, self.location.origin).href;
      const clientsList = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });
      for (const client of clientsList) {
        if ("focus" in client && client.url.startsWith(self.location.origin)) {
          await client.focus();
          return undefined;
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(absolute);
      }
      return undefined;
    })(),
  );
});