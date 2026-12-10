import { describe, expect, it } from "vitest";

import { eventTypeFromItemCategory } from "./itemCategoryEventType";
import type { InternalAgendaItemDetail } from "./types";

const baseItem = {
  id: 1,
  title: "Teste",
  status: "draft" as const,
  visibility: "internal" as const,
  participantCount: 0,
  updatedAt: "2026-01-01T00:00:00Z",
  createdAt: "2026-01-01T00:00:00Z",
} satisfies InternalAgendaItemDetail;

describe("eventTypeFromItemCategory", () => {
  it("monta tipo a partir da categoria do item", () => {
    expect(
      eventTypeFromItemCategory({
        ...baseItem,
        categoryId: 4,
        categoryName: "Convocação",
        categoryIcon: "campaign",
      }),
    ).toEqual({
      id: 4,
      name: "Convocação",
      icon: "campaign",
    });
  });

  it("retorna null sem categoria", () => {
    expect(eventTypeFromItemCategory(baseItem)).toBeNull();
  });
});