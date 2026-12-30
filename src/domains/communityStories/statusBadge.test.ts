import { describe, expect, it } from "vitest";

import { communityStoryStatusBadgeClass } from "./statusBadge";

describe("communityStoryStatusBadgeClass", () => {
  it("usa pílulas do tema com contraste no claro", () => {
    expect(communityStoryStatusBadgeClass("submitted")).toContain(
      "bcl-status-badge--sky",
    );
    expect(communityStoryStatusBadgeClass("published")).toContain(
      "bcl-status-badge--emerald",
    );
  });
});