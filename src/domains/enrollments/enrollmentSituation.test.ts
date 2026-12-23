import { describe, expect, it } from "vitest";

import {
  enrollmentSituationClass,
  enrollmentSituationLabel,
} from "./enrollmentSituation";

describe("enrollmentSituation", () => {
  it("rotula ausência e ciclo vigente", () => {
    expect(enrollmentSituationLabel("absent")).toBe("Sem matrícula");
    expect(enrollmentSituationLabel("expiring")).toBe("A vencer");
  });

  it("aplica classes distintas por situação", () => {
    expect(enrollmentSituationClass("draft")).toContain("bcl-status-badge--violet");
    expect(enrollmentSituationClass("completed")).toContain(
      "bcl-status-badge--emerald",
    );
    expect(enrollmentSituationClass("absent")).toContain(
      "bcl-status-badge--neutral",
    );
  });
});