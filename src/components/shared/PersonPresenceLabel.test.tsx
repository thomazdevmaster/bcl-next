// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { PersonPresenceLabel } from "@/components/shared/PersonPresenceLabel";

describe("PersonPresenceLabel", () => {
  it("mostra nome com rótulo de acesso no modo access", () => {
    const now = new Date("2026-06-15T15:00:00.000Z");
    vi.useFakeTimers();
    vi.setSystemTime(now);
    const last = new Date(now.getTime() - 10_000).toISOString();

    render(
      <PersonPresenceLabel
        displayName="Maria"
        lastSeenAt={last}
        mode="access"
      />,
    );

    expect(screen.getByText("Online")).toBeTruthy();
    vi.useRealTimers();
  });

  it("mostra só o nome no modo person", () => {
    render(
      <PersonPresenceLabel displayName="João Silva" lastSeenAt={null} />,
    );
    expect(screen.getByText("João Silva")).toBeTruthy();
  });
});