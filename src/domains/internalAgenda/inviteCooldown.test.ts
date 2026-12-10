import { describe, expect, it } from "vitest";

import { canResendInternalAgendaInvite } from "./inviteCooldown";

describe("canResendInternalAgendaInvite", () => {
  it("permite primeiro envio sem data", () => {
    expect(canResendInternalAgendaInvite(null)).toBe(true);
  });

  it("bloqueia reenvio antes de 3 dias", () => {
    const now = Date.parse("2026-12-10T12:00:00.000Z");
    const invitedAt = "2026-12-09T12:00:00.000Z";
    expect(canResendInternalAgendaInvite(invitedAt, now)).toBe(false);
  });

  it("libera após 3 dias", () => {
    const now = Date.parse("2026-12-13T12:00:01.000Z");
    const invitedAt = "2026-12-09T12:00:00.000Z";
    expect(canResendInternalAgendaInvite(invitedAt, now)).toBe(true);
  });
});