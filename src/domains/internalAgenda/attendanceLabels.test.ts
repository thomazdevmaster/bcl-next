import { describe, expect, it } from "vitest";

import { formatInternalAgendaAttendanceStatus } from "./attendanceLabels";

describe("formatInternalAgendaAttendanceStatus", () => {
  it("traduz valores conhecidos para pt-BR", () => {
    expect(formatInternalAgendaAttendanceStatus("pending")).toBe("Pendente");
    expect(formatInternalAgendaAttendanceStatus("confirmed")).toBe(
      "Confirmou presença",
    );
    expect(formatInternalAgendaAttendanceStatus("declined")).toBe(
      "Não poderá participar",
    );
  });
});