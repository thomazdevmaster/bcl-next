import { describe, expect, it } from "vitest";

import {
  pollEventAudienceFromSnapshot,
  pollEventAudienceSchema,
  toPollEventAudienceRequest,
} from "./pollEventAudience.schema";

describe("pollEventAudienceFromSnapshot", () => {
  it("reconstrói valores do formulário a partir do snapshot da API", () => {
    expect(
      pollEventAudienceFromSnapshot({
        roleKeys: ["admin"],
        userIds: [1, 2],
        boardMembers: true,
        associateCategoryIds: [3],
      }),
    ).toEqual({
      roleKeys: ["admin"],
      userIds: ["1", "2"],
      boardMembers: true,
      associateCategoryIds: ["3"],
    });
  });
});

describe("toPollEventAudienceRequest", () => {
  it("envia audiência numérica para a API", () => {
    const parsed = pollEventAudienceSchema.parse({
      roleKeys: [],
      userIds: ["2", "5"],
      boardMembers: false,
      associateCategoryIds: ["10"],
    });
    expect(toPollEventAudienceRequest(parsed)).toEqual({
      roleKeys: [],
      userIds: [2, 5],
      boardMembers: false,
      associateCategoryIds: [10],
    });
  });
});