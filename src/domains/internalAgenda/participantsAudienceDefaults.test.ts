import { afterEach, describe, expect, it, vi } from "vitest";

import { listAssociateCategories } from "@/domains/associates/api";

import { resolveParticipantsAudienceDefaults } from "./participantsAudienceDefaults";
import type { InternalAgendaItemDetail } from "./types";

vi.mock("@/domains/associates/api", () => ({
  listAssociateCategories: vi.fn(),
}));

const baseItem = {
  id: 1,
  participantCount: 0,
  participantAudience: null,
} as InternalAgendaItemDetail;

afterEach(() => {
  vi.clearAllMocks();
});

describe("resolveParticipantsAudienceDefaults", () => {
  it("seleciona todas as categorias ativas quando o evento é público e não há participantes", async () => {
    vi.mocked(listAssociateCategories).mockResolvedValue([
      { id: 10, name: "A", active: true, slug: "a", presenceRequired: false },
      { id: 11, name: "B", active: false, slug: "b", presenceRequired: false },
      { id: 12, name: "C", active: true, slug: "c", presenceRequired: false },
    ]);

    const result = await resolveParticipantsAudienceDefaults({
      ...baseItem,
      visibility: "public",
    });

    expect(result.associateCategoryIds).toEqual(["10", "12"]);
    expect(result.roleKeys).toEqual([]);
    expect(result.userIds).toEqual([]);
    expect(result.boardMembers).toBe(false);
  });

  it("mantém audiência vazia quando o evento é interno sem participantes", async () => {
    const result = await resolveParticipantsAudienceDefaults({
      ...baseItem,
      visibility: "internal",
    });

    expect(listAssociateCategories).not.toHaveBeenCalled();
    expect(result.associateCategoryIds).toEqual([]);
    expect(result.userIds).toEqual([]);
  });

  it("restaura o snapshot quando já há participantes", async () => {
    const result = await resolveParticipantsAudienceDefaults({
      ...baseItem,
      participantCount: 2,
      visibility: "public",
      participantAudience: {
        roleKeys: ["musico"],
        userIds: [5],
        boardMembers: false,
        associateCategoryIds: [3],
      },
    });

    expect(listAssociateCategories).not.toHaveBeenCalled();
    expect(result.roleKeys).toEqual(["musico"]);
    expect(result.userIds).toEqual(["5"]);
    expect(result.associateCategoryIds).toEqual(["3"]);
  });
});