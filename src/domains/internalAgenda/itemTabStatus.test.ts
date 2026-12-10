import { describe, expect, it } from "vitest";

import { pollEventAudienceDefaultValues } from "@/domains/polls/schemas/pollEventAudience.schema";

import { internalAgendaItemTabStatuses } from "./itemTabStatus";
import type { InternalAgendaItemDetail } from "./types";

const categoryWithDocsAndPolls = {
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

const itemBase: InternalAgendaItemDetail = {
  id: 1,
  categoryId: 1,
  categoryName: "Convocação",
  title: "Reunião",
  description: "",
  startsAt: "2026-12-09T22:00:00.000Z",
  venue: "Sede",
  status: "draft",
  visibility: "internal",
  participantCount: 0,
  participantAudience: null,
  pollEventId: null,
  presentationId: null,
  updatedAt: "2026-12-09T12:00:00.000Z",
  createdAt: "2026-12-09T12:00:00.000Z",
  category: categoryWithDocsAndPolls,
};

describe("internalAgendaItemTabStatuses", () => {
  it("marca dados incompletos sem categoria", () => {
    const statuses = internalAgendaItemTabStatuses({
      dataValues: {
        categoryId: "",
        title: "Reunião",
        description: "",
        startsAt: "2026-12-09T19:00",
        endsAt: "",
        venue: "",
        videoUrl: "",
        coverUrl: "",
        visibility: "internal",
        presenceRequired: false,
      },
      audienceValues: pollEventAudienceDefaultValues,
      item: itemBase,
    });
    expect(statuses.dados).toBe("incomplete");
    expect(statuses.publicacao).toBe("incomplete");
  });

  it("marca participantes completos com audiência e convidados", () => {
    const statuses = internalAgendaItemTabStatuses({
      dataValues: {
        categoryId: "1",
        title: "Reunião",
        description: "",
        startsAt: "2026-12-09T19:00",
        endsAt: "",
        venue: "Sede",
        videoUrl: "",
        coverUrl: "",
        visibility: "internal",
        presenceRequired: false,
      },
      audienceValues: {
        roleKeys: ["musico"],
        userIds: [],
        boardMembers: false,
        associateCategoryIds: [],
      },
      item: { ...itemBase, participantCount: 3 },
    });
    expect(statuses.dados).toBe("complete");
    expect(statuses.participantes).toBe("complete");
  });

  it("ignora abas opcionais desligadas na categoria", () => {
    const statuses = internalAgendaItemTabStatuses({
      dataValues: {
        categoryId: "1",
        title: "Reunião",
        description: "",
        startsAt: "2026-12-09T19:00",
        endsAt: "",
        venue: "Sede",
        videoUrl: "",
        coverUrl: "",
        visibility: "internal",
        presenceRequired: false,
      },
      audienceValues: pollEventAudienceDefaultValues,
      item: {
        ...itemBase,
        category: {
          ...categoryWithDocsAndPolls,
          usesDocuments: false,
          usesPolls: false,
        },
      },
      documentCount: 0,
    });
    expect(statuses.documentos).toBe("complete");
    expect(statuses.enquetes).toBe("complete");
  });

  it("documentos e enquetes só completam com conteúdo quando a categoria exige", () => {
    const statuses = internalAgendaItemTabStatuses({
      dataValues: {
        categoryId: "1",
        title: "Reunião",
        description: "",
        startsAt: "2026-12-09T19:00",
        endsAt: "",
        venue: "Sede",
        videoUrl: "",
        coverUrl: "",
        visibility: "internal",
        presenceRequired: false,
      },
      audienceValues: pollEventAudienceDefaultValues,
      item: itemBase,
      documentCount: 0,
    });
    expect(statuses.documentos).toBe("incomplete");
    expect(statuses.enquetes).toBe("incomplete");
  });
});