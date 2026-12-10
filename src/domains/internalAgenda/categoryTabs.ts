import type { InternalAgendaCategoryCapabilities } from "./types";

export const INTERNAL_AGENDA_CORE_TABS = ["dados", "participantes"] as const;

export const INTERNAL_AGENDA_OPTIONAL_TABS = [
  "documentos",
  "enquetes",
  "repertorio",
  "audio",
] as const;

export const INTERNAL_AGENDA_PUBLISH_TAB = "publicacao" as const;

export type InternalAgendaItemTab =
  | (typeof INTERNAL_AGENDA_CORE_TABS)[number]
  | (typeof INTERNAL_AGENDA_OPTIONAL_TABS)[number]
  | typeof INTERNAL_AGENDA_PUBLISH_TAB;

const TAB_META: Record<
  InternalAgendaItemTab,
  { label: string; icon: string; tabId: string; panelId: string }
> = {
  dados: {
    label: "Dados",
    icon: "edit_note",
    tabId: "internal-agenda-item-dados-tab",
    panelId: "internal-agenda-item-dados-panel",
  },
  participantes: {
    label: "Participantes",
    icon: "group",
    tabId: "internal-agenda-item-participantes-tab",
    panelId: "internal-agenda-item-participantes-panel",
  },
  documentos: {
    label: "Documentos",
    icon: "description",
    tabId: "internal-agenda-item-documentos-tab",
    panelId: "internal-agenda-item-documentos-panel",
  },
  enquetes: {
    label: "Enquetes",
    icon: "ballot",
    tabId: "internal-agenda-item-enquetes-tab",
    panelId: "internal-agenda-item-enquetes-panel",
  },
  repertorio: {
    label: "Repertório",
    icon: "queue_music",
    tabId: "internal-agenda-item-repertorio-tab",
    panelId: "internal-agenda-item-repertorio-panel",
  },
  audio: {
    label: "Áudio tema",
    icon: "music_note",
    tabId: "internal-agenda-item-audio-tab",
    panelId: "internal-agenda-item-audio-panel",
  },
  publicacao: {
    label: "Publicação",
    icon: "publish",
    tabId: "internal-agenda-item-publicacao-tab",
    panelId: "internal-agenda-item-publicacao-panel",
  },
};

export function internalAgendaCategoryCapabilities(
  category?: InternalAgendaCategoryCapabilities | null,
): Required<InternalAgendaCategoryCapabilities> {
  return {
    usesDocuments: Boolean(category?.usesDocuments),
    usesPolls: Boolean(category?.usesPolls),
    usesRepertoire: Boolean(category?.usesRepertoire),
    usesThemeAudio: Boolean(category?.usesThemeAudio),
  };
}

export function internalAgendaTabsForCategory(
  category?: InternalAgendaCategoryCapabilities | null,
): InternalAgendaItemTab[] {
  const flags = internalAgendaCategoryCapabilities(category);
  const tabs: InternalAgendaItemTab[] = [...INTERNAL_AGENDA_CORE_TABS];
  if (flags.usesDocuments) tabs.push("documentos");
  if (flags.usesPolls) tabs.push("enquetes");
  if (flags.usesRepertoire) tabs.push("repertorio");
  if (flags.usesThemeAudio) tabs.push("audio");
  tabs.push(INTERNAL_AGENDA_PUBLISH_TAB);
  return tabs;
}

export function internalAgendaTabDefinitions(
  category?: InternalAgendaCategoryCapabilities | null,
) {
  return internalAgendaTabsForCategory(category).map((value) => ({
    value,
    ...TAB_META[value],
  }));
}

export function internalAgendaTabIndex(
  tab: InternalAgendaItemTab,
  category?: InternalAgendaCategoryCapabilities | null,
): number {
  return internalAgendaTabsForCategory(category).indexOf(tab);
}

export function nextInternalAgendaTab(
  current: InternalAgendaItemTab,
  category?: InternalAgendaCategoryCapabilities | null,
): InternalAgendaItemTab | null {
  const tabs = internalAgendaTabsForCategory(category);
  const index = tabs.indexOf(current);
  if (index < 0 || index >= tabs.length - 1) return null;
  return tabs[index + 1] ?? null;
}

export function previousInternalAgendaTab(
  current: InternalAgendaItemTab,
  category?: InternalAgendaCategoryCapabilities | null,
): InternalAgendaItemTab | null {
  const tabs = internalAgendaTabsForCategory(category);
  const index = tabs.indexOf(current);
  if (index <= 0) return null;
  return tabs[index - 1] ?? null;
}