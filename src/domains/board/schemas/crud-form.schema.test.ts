import { describe, expect, it } from "vitest";

import { boardCrudFormSchema } from "./crud-form.schema";

const valid = {
  resource: "board" as const,
  personId: "12",
  position: "presidente" as const,
  startedAt: "2024-03-01",
};

describe("boardCrudFormSchema", () => {
  it("acceptsValidBoardMember", () => {
    expect(boardCrudFormSchema.safeParse(valid).success).toBe(true);
  });

  it("rejectsMissingCargo", () => {
    const result = boardCrudFormSchema.safeParse({
      ...valid,
      position: "",
    });
    expect(result.success).toBe(false);
  });

  it("rejectsFutureStartDate", () => {
    const result = boardCrudFormSchema.safeParse({
      ...valid,
      startedAt: "2099-01-01",
    });
    expect(result.success).toBe(false);
  });
});