import { describe, expect, it, vi } from "vitest";

import { documentAwarenessDeadlinePassed } from "./awarenessDeadline";

describe("documentAwarenessDeadlinePassed", () => {
  it("retorna false sem prazo", () => {
    expect(documentAwarenessDeadlinePassed(null)).toBe(false);
  });

  it("detecta prazo vencido", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-10T12:00:00Z"));
    expect(documentAwarenessDeadlinePassed("2026-12-09T23:59:59.999Z")).toBe(
      true,
    );
    expect(documentAwarenessDeadlinePassed("2026-12-11T00:00:00Z")).toBe(false);
    vi.useRealTimers();
  });
});