import { describe, expect, it } from "vitest";

import {
  audienceHasSelection,
  audienceSyncKey,
} from "./participantsAudienceSync";

describe("participantsAudienceSync", () => {
  it("detecta audiência vazia", () => {
    expect(
      audienceHasSelection({
        roleKeys: [],
        userIds: [],
        boardMembers: false,
        associateCategoryIds: [],
      }),
    ).toBe(false);
  });

  it("gera chave estável independente da ordem", () => {
    const a = audienceSyncKey({
      roleKeys: ["musico", "aluno"],
      userIds: ["2", "1"],
      boardMembers: false,
      associateCategoryIds: ["10"],
    });
    const b = audienceSyncKey({
      roleKeys: ["aluno", "musico"],
      userIds: ["1", "2"],
      boardMembers: false,
      associateCategoryIds: ["10"],
    });
    expect(a).toBe(b);
  });
});