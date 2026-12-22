import { describe, expect, it } from "vitest";

import { formatIsoDateForDisplay } from "./UserApprovalDataReview";

describe("formatIsoDateForDisplay", () => {
  it("formata ISO em dd/mm/aaaa", () => {
    expect(formatIsoDateForDisplay("1990-05-10")).toBe("10/05/1990");
  });

  it("retorna vazio para string vazia", () => {
    expect(formatIsoDateForDisplay("")).toBe("");
  });
});