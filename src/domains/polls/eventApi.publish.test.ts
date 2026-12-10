import { describe, expect, it, vi } from "vitest";

import { publishPollEventQuestionsDirect } from "./eventApi";

vi.mock("@/lib/api", () => ({
  apiFetch: vi.fn(),
}));

describe("publishPollEventQuestionsDirect", () => {
  it("envia somente ids e notificação padrão, sem sobrescrever privacidade", async () => {
    const { apiFetch } = await import("@/lib/api");
    vi.mocked(apiFetch).mockResolvedValue({ eventId: 1, published: [] });

    await publishPollEventQuestionsDirect(7, [8, 9], {
      title: "Título",
      body: "Corpo",
    });

    expect(apiFetch).toHaveBeenCalledWith("/poll-events/7/publish", {
      method: "POST",
      body: JSON.stringify({
        pollIds: [8, 9],
        sendNotification: true,
        notificationTitle: "Título",
        notificationBody: "Corpo",
      }),
    });
  });
});