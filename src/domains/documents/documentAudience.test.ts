import { describe, expect, it } from "vitest";

import { pollEventAudienceFromSnapshot } from "@/domains/polls/schemas/pollEventAudience.schema";

import type { DocumentAudienceSnapshot } from "./types";

describe("document audience snapshot", () => {
  it("mapeia audiência salva para o formulário de publicação", () => {
    const snapshot: DocumentAudienceSnapshot = {
      roleKeys: ["maestro"],
      userIds: [12, 34],
      boardMembers: true,
      associateCategoryIds: [5],
    };
    expect(pollEventAudienceFromSnapshot(snapshot)).toEqual({
      roleKeys: ["maestro"],
      userIds: ["12", "34"],
      boardMembers: true,
      associateCategoryIds: ["5"],
    });
  });
});