import type { Presentation } from "@/domains/presentations/types";

import type { InternalAgendaItemDetail } from "./types";

export function eventTypeFromItemCategory(
  item: InternalAgendaItemDetail,
): Presentation["eventType"] {
  if (item.categoryId == null || !item.categoryName?.trim()) {
    return null;
  }
  return {
    id: item.categoryId,
    name: item.categoryName.trim(),
    icon: item.categoryIcon?.trim() || "event",
  };
}