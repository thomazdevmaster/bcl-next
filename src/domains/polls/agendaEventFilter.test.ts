import { describe, expect, it } from "vitest";

import {
  agendaTitleForPollEvent,
  filterPollEventsByAgenda,
  pollAgendaFilterOptions,
} from "./agendaEventFilter";
import type { PollEventSummary } from "./eventTypes";

const base = {
  description: null,
  status: "draft" as const,
  recipientCount: 0,
  questionsCount: 0,
  updatedAt: "2026-01-01T00:00:00.000Z",
};

const events: PollEventSummary[] = [
  {
    ...base,
    id: 1,
    title: "Enquete A",
    internalAgendaItemId: 10,
    internalAgendaItemTitle: "Reunião de diretoria",
  },
  {
    ...base,
    id: 2,
    title: "Enquete B",
    internalAgendaItemId: 10,
    internalAgendaItemTitle: "Reunião de diretoria",
  },
  {
    ...base,
    id: 3,
    title: "Enquete C",
    internalAgendaItemId: 20,
    internalAgendaItemTitle: "Ensaio geral",
  },
  {
    ...base,
    id: 4,
    title: "Avulsa",
  },
];

describe("agendaEventFilter", () => {
  it("usa o título do evento da agenda na coluna", () => {
    expect(agendaTitleForPollEvent(events[0]!)).toBe("Reunião de diretoria");
    expect(agendaTitleForPollEvent(events[3]!)).toBe("");
  });

  it("monta opções de filtro sem duplicar eventos da agenda", () => {
    const options = pollAgendaFilterOptions(events);
    expect(options.map((row) => row.value)).toEqual([
      "",
      "all",
      "none",
      "20",
      "10",
    ]);
    expect(options.find((row) => row.value === "10")?.label).toBe(
      "Reunião de diretoria",
    );
  });

  it("filtra por evento da agenda ou sem vínculo", () => {
    expect(filterPollEventsByAgenda(events, "10").map((row) => row.id)).toEqual([
      1, 2,
    ]);
    expect(filterPollEventsByAgenda(events, "none").map((row) => row.id)).toEqual([
      4,
    ]);
    expect(filterPollEventsByAgenda(events, "all")).toHaveLength(4);
  });
});
