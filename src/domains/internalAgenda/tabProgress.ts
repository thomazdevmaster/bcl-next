import type { PollEventAudienceFormValues } from "@/domains/polls/schemas/pollEventAudience.schema";

import {
  internalAgendaCategoryCapabilities,
  internalAgendaTabIndex,
  internalAgendaTabsForCategory,
  type InternalAgendaItemTab,
} from "./categoryTabs";
import { internalAgendaItemTabStatuses } from "./itemTabStatus";
import type { InternalAgendaItemFormValues } from "./schemas/item.schema";
import type { InternalAgendaItemDetail } from "./types";

export type { InternalAgendaItemTab } from "./categoryTabs";
export { internalAgendaTabIndex } from "./categoryTabs";

export function internalAgendaInitialMaxReachableTabIndex(
  item: InternalAgendaItemDetail,
  documentCount: number,
  dataValues: InternalAgendaItemFormValues,
  audienceValues: PollEventAudienceFormValues,
): number {
  const category = item.category;
  const tabs = internalAgendaTabsForCategory(category);
  const statuses = internalAgendaItemTabStatuses({
    item,
    dataValues,
    audienceValues,
    documentCount,
  });
  if (statuses.dados !== "complete") return 0;
  if (statuses.participantes !== "complete") return 1;

  let max = 1;
  const publishIndex = tabs.indexOf("publicacao");
  for (const tab of tabs.slice(2, publishIndex >= 0 ? publishIndex : tabs.length)) {
    max = tabs.indexOf(tab);
    if (statuses[tab] !== "complete") {
      return max;
    }
  }
  max = publishIndex >= 0 ? publishIndex : max;
  if (item.status === "published" || item.presentationId != null) {
    return tabs.length - 1;
  }
  return max;
}

export function internalAgendaCanAdvanceFromTab(
  tab: InternalAgendaItemTab,
  statuses: Record<InternalAgendaItemTab, "complete" | "incomplete">,
  category?: InternalAgendaItemDetail["category"],
): boolean {
  const flags = internalAgendaCategoryCapabilities(category);
  switch (tab) {
    case "dados":
      return statuses.dados === "complete";
    case "participantes":
      return statuses.participantes === "complete";
    case "documentos":
      return !flags.usesDocuments || statuses.documentos === "complete";
    case "enquetes":
      return !flags.usesPolls || statuses.enquetes === "complete";
    case "repertorio":
      return !flags.usesRepertoire || statuses.repertorio === "complete";
    case "audio":
      return !flags.usesThemeAudio || statuses.audio === "complete";
    default:
      return false;
  }
}

export function canSelectInternalAgendaTab(
  tab: InternalAgendaItemTab,
  maxReachableTabIndex: number,
  category?: InternalAgendaItemDetail["category"],
): boolean {
  return internalAgendaTabIndex(tab, category) <= maxReachableTabIndex;
}