import { describe, expect, it } from "vitest";

import { resolvePresence } from "@/domains/users/presence";

describe("resolvePresence", () => {
  const now = new Date("2026-06-15T15:00:00.000Z");

  it("marca Online com menos de 1 minuto", () => {
    const last = new Date(now.getTime() - 30_000).toISOString();
    expect(resolvePresence(last, now)).toMatchObject({
      tone: "online",
      label: "Online",
      showDot: true,
    });
  });

  it("marca Hoje entre 1 minuto e 24 horas", () => {
    const last = new Date(now.getTime() - 5 * 60_000).toISOString();
    expect(resolvePresence(last, now)).toMatchObject({
      tone: "today",
      label: "Hoje",
      showDot: true,
    });
  });

  it("formata data e hora após 24 horas sem bolinha", () => {
    const last = new Date(now.getTime() - 25 * 60 * 60_000).toISOString();
    const result = resolvePresence(last, now);
    expect(result.tone).toBe("away");
    expect(result.showDot).toBe(false);
    expect(result.label).not.toBe("Online");
    expect(result.label).not.toBe("Hoje");
    expect(result.label).toMatch(/\d/);
  });

  it("retorna traço sem lastSeenAt", () => {
    expect(resolvePresence(null, now).label).toBe("—");
    expect(resolvePresence(undefined, now).showDot).toBe(false);
  });
});