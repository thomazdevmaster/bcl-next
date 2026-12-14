import { describe, expect, it } from "vitest";

import { pollEventAudienceDefaultValues } from "@/domains/polls/schemas/pollEventAudience.schema";

import {
  canSelectInternalAgendaTab,
  internalAgendaCanAdvanceFromTab,
  internalAgendaInitialMaxReachableTabIndex,
  internalAgendaTabIndex,
} from "./tabProgress";
import type { InternalAgendaItemDetail } from "./types";

const categoryWithDocsPolls = {
  id: 1,
  name: "Convocação",
  slug: "convocacao",
  icon: "groups",
  presenceRequired: false,
  usesDocuments: true,
  usesPolls: true,
  usesRepertoire: false,
  usesThemeAudio: false,
};

function baseItem(
  patch: Partial<InternalAgendaItemDetail> = {},
): InternalAgendaItemDetail {
  return {
    id: 1,
    categoryId: null,
    title: "",
    description: "",
    startsAt: null,
    venue: "",
    status: "draft",
    visibility: "internal",
    participantCount: 0,
    participantAudience: null,
    pollEventsCount: 0,
    presentationId: null,
    coverUrl: null,
    videoUrl: null,
    endsAt: null,
    updatedAt: "2026-12-09T12:00:00.000Z",
    createdAt: "2026-12-09T12:00:00.000Z",
    ...patch,
  };
}

const dadosCompletos = {
  categoryId: "1",
  title: "Reunião",
  description: "",
  startsAt: "2026-12-09T19:00",
  endsAt: "",
  venue: "Sede",
  videoUrl: "",
  coverUrl: "",
  visibility: "internal" as const,
  presenceRequired: false,
};

const fullIncompleteStatuses = {
  dados: "incomplete" as const,
  participantes: "incomplete" as const,
  documentos: "incomplete" as const,
  enquetes: "incomplete" as const,
  repertorio: "incomplete" as const,
  audio: "incomplete" as const,
  publicacao: "incomplete" as const,
};

describe("internalAgenda tabProgress", () => {
  it("trava abas seguintes em item novo", () => {
    expect(
      internalAgendaInitialMaxReachableTabIndex(
        baseItem(),
        0,
        {
          categoryId: "",
          title: "",
          description: "",
          startsAt: "",
          endsAt: "",
          venue: "",
          videoUrl: "",
          coverUrl: "",
          visibility: "internal",
          presenceRequired: false,
        },
        pollEventAudienceDefaultValues,
      ),
    ).toBe(0);
    expect(canSelectInternalAgendaTab("dados", 0)).toBe(true);
    expect(canSelectInternalAgendaTab("participantes", 0)).toBe(false);
  });

  it("libera participantes quando dados estão completos no servidor", () => {
    expect(
      internalAgendaInitialMaxReachableTabIndex(
        baseItem({
          categoryId: 1,
          title: "Reunião",
          startsAt: "2026-12-09T22:00:00.000Z",
          participantCount: 0,
        }),
        0,
        dadosCompletos,
        pollEventAudienceDefaultValues,
      ),
    ).toBe(1);
  });

  it("libera documentos quando há participantes", () => {
    const item = baseItem({
      categoryId: 1,
      title: "Reunião",
      startsAt: "2026-12-09T22:00:00.000Z",
      participantCount: 2,
      category: categoryWithDocsPolls,
    });
    expect(
      internalAgendaInitialMaxReachableTabIndex(
        item,
        0,
        dadosCompletos,
        {
          roleKeys: ["musico"],
          userIds: [],
          boardMembers: false,
          associateCategoryIds: [],
        },
      ),
    ).toBe(2);
  });

  it("avanço exige etapa validada", () => {
    expect(
      internalAgendaCanAdvanceFromTab("dados", fullIncompleteStatuses),
    ).toBe(false);
    expect(
      internalAgendaCanAdvanceFromTab("dados", {
        ...fullIncompleteStatuses,
        dados: "complete",
      }),
    ).toBe(true);
    expect(
      internalAgendaCanAdvanceFromTab(
        "documentos",
        fullIncompleteStatuses,
        categoryWithDocsPolls,
      ),
    ).toBe(false);
    expect(
      internalAgendaCanAdvanceFromTab(
        "documentos",
        {
          ...fullIncompleteStatuses,
          documentos: "complete",
        },
        categoryWithDocsPolls,
      ),
    ).toBe(true);
  });

  it("libera enquetes quando documentos estão concluídos", () => {
    const item = baseItem({
      categoryId: 1,
      title: "Reunião",
      startsAt: "2026-12-09T22:00:00.000Z",
      participantCount: 2,
      category: categoryWithDocsPolls,
    });
    expect(
      internalAgendaInitialMaxReachableTabIndex(
        item,
        2,
        dadosCompletos,
        {
          roleKeys: ["musico"],
          userIds: [],
          boardMembers: false,
          associateCategoryIds: [],
        },
      ),
    ).toBe(3);
  });

  it("mapeia índice das abas conforme a categoria", () => {
    expect(internalAgendaTabIndex("publicacao", categoryWithDocsPolls)).toBe(4);
    expect(internalAgendaTabIndex("publicacao")).toBe(2);
  });
});