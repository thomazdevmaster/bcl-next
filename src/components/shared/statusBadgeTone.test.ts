import { describe, expect, it } from "vitest";

import {
  statusBadgeClass,
  statusFormatTone,
} from "@/components/shared/statusBadgeTone";

describe("statusBadgeTone", () => {
  it("usa classes CSS com contraste definido no tema", () => {
    expect(statusBadgeClass("emerald")).toContain("bcl-status-badge");
    expect(statusBadgeClass("emerald")).toContain("bcl-status-badge--emerald");
  });

  it("mapeia valores de status do CRUD", () => {
    expect(statusFormatTone("draft")).toBe("violet");
    expect(statusFormatTone("active")).toBe("emerald");
    expect(statusFormatTone("unknown")).toBeNull();
  });
});