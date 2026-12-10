import { describe, expect, it } from "vitest";

import {
  internalAgendaWhenDisplay,
  formatInternalAgendaWhen,
  internalAgendaWhenToneClass,
} from "./scheduleDisplay";

describe("formatInternalAgendaWhen", () => {
  it("returns em dash when empty", () => {
    expect(formatInternalAgendaWhen(null)).toBe("—");
  });
});

describe("internalAgendaWhenDisplay", () => {
  it("marks past published events", () => {
    const display = internalAgendaWhenDisplay(
      { startsAt: "2020-01-01T15:00:00.000Z", status: "published" },
      new Date("2026-06-01T12:00:00.000Z"),
    );
    expect(display.tone).toBe("past");
  });

  it("highlights draft in current month", () => {
    const display = internalAgendaWhenDisplay(
      { startsAt: "2026-12-15T18:00:00.000Z", status: "draft" },
      new Date("2026-12-10T12:00:00.000Z"),
    );
    expect(display.tone).toBe("currentMonthDraft");
  });

  it("highlights published in current month", () => {
    const display = internalAgendaWhenDisplay(
      { startsAt: "2026-12-20T18:00:00.000Z", status: "published" },
      new Date("2026-12-10T12:00:00.000Z"),
    );
    expect(display.tone).toBe("currentMonthPublished");
  });

  it("uses theme tokens for draft date contrast in the table", () => {
    expect(internalAgendaWhenToneClass.currentMonthDraft).toContain(
      "--agenda-when-draft-strong-fg",
    );
    expect(internalAgendaWhenToneClass.futureDraft).toContain(
      "--agenda-when-draft-fg",
    );
    expect(internalAgendaWhenToneClass.currentMonthPublished).toContain(
      "--agenda-when-published-strong-fg",
    );
  });
});