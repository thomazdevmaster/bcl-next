import type { IconSelectOption } from "@/components/shared/IconSelect";

import type { PollEventSummary } from "./eventTypes";

export type PollAgendaFilterValue = "" | "none" | (string & {});

export function agendaTitleForPollEvent(event: PollEventSummary): string {
  if (event.internalAgendaItemId == null) {
    return "";
  }
  const title = event.internalAgendaItemTitle?.trim();
  return title || `Item #${event.internalAgendaItemId}`;
}

export function pollAgendaFilterOptions(
  events: readonly PollEventSummary[],
): IconSelectOption<string>[] {
  const byId = new Map<string, string>();
  for (const event of events) {
    if (event.internalAgendaItemId == null) continue;
    const key = String(event.internalAgendaItemId);
    if (!byId.has(key)) {
      byId.set(key, agendaTitleForPollEvent(event));
    }
  }
  const agendaOptions = [...byId.entries()]
    .sort((left, right) => left[1].localeCompare(right[1], "pt-BR"))
    .map(([value, label]) => ({
      value,
      label,
      icon: "event" as const,
    }));

  return [
    { value: "", label: "Selecione…", icon: "filter_list" },
    { value: "all", label: "Todos os eventos da agenda", icon: "event" },
    { value: "none", label: "Sem agenda interna", icon: "link_off" },
    ...agendaOptions,
  ];
}

export function filterPollEventsByAgenda(
  events: readonly PollEventSummary[],
  filter: string,
): PollEventSummary[] {
  if (!filter || filter === "all") {
    return [...events];
  }
  if (filter === "none") {
    return events.filter((event) => event.internalAgendaItemId == null);
  }
  const agendaItemId = Number(filter);
  if (!Number.isFinite(agendaItemId) || agendaItemId <= 0) {
    return [...events];
  }
  return events.filter((event) => event.internalAgendaItemId === agendaItemId);
}
