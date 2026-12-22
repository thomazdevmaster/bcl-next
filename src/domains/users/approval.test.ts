import { describe, expect, it } from "vitest";

import { isAwaitingApprovalStatus } from "./approval";

describe("isAwaitingApprovalStatus", () => {
  it("recognizes canonical and legacy values", () => {
    expect(isAwaitingApprovalStatus("awaiting_approval")).toBe(true);
    expect(isAwaitingApprovalStatus("pending")).toBe(true);
    expect(isAwaitingApprovalStatus("approved")).toBe(false);
    expect(isAwaitingApprovalStatus(undefined)).toBe(false);
  });
});