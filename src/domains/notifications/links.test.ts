import { describe, expect, it } from "vitest";

import { resolveNotificationLink } from "./links";
import type { NotificationItem } from "./types";

describe("resolveNotificationLink", () => {
  it("opens poll result notifications on vote page", () => {
    const item: NotificationItem = {
      id: 11,
      type: "poll_results_available",
      title: "Resultados",
      body: "Confira.",
      targetUrl: "/enquetes/8",
      payload: { pollId: 8 },
      actorUserId: 1,
      createdAt: "2026-12-08T12:00:00Z",
      readAt: null,
      archived: false,
    };

    expect(resolveNotificationLink(item)).toEqual({
      href: "/enquetes/8",
      external: false,
    });
  });

  it("opens poll notifications on vote page", () => {
    const item: NotificationItem = {
      id: 10,
      type: "poll_published",
      title: "Nova enquete",
      body: "Participe da votação.",
      targetUrl: "/enquetes/3",
      payload: { pollId: 3 },
      actorUserId: 1,
      createdAt: "2026-12-08T12:00:00Z",
      readAt: null,
      archived: false,
    };

    expect(resolveNotificationLink(item)).toEqual({
      href: "/enquetes/3",
      external: false,
    });
  });

  it("opens poll event notifications on event vote page", () => {
    const item: NotificationItem = {
      id: 12,
      type: "poll_published",
      title: "Assembleia",
      body: "Responda a enquete do evento.",
      targetUrl: "/enquetes/eventos/29",
      payload: { pollEventId: 29 },
      actorUserId: 1,
      createdAt: "2026-12-08T12:00:00Z",
      readAt: null,
      archived: false,
    };

    expect(resolveNotificationLink(item)).toEqual({
      href: "/enquetes/eventos/29",
      external: false,
    });
  });

  it("opens document file notifications on shared document page", () => {
    const item: NotificationItem = {
      id: 9,
      type: "document_file",
      title: "Novo memorando",
      body: "Leia com atenção.",
      targetUrl: "/documentos/15",
      payload: { documentId: 15 },
      actorUserId: 1,
      createdAt: "2026-12-08T12:00:00Z",
      readAt: null,
      archived: false,
    };

    expect(resolveNotificationLink(item)).toEqual({
      href: "/documentos/15",
      external: false,
    });
  });

  it("opens published presentation notifications in the unified agenda", () => {
    const item: NotificationItem = {
      id: 1,
      type: "agenda_event_published",
      title: "Novo evento",
      body: "Um evento foi publicado.",
      targetUrl: null,
      payload: { presentationId: "concerto/12" },
      actorUserId: null,
      createdAt: "2026-11-01T12:00:00Z",
      readAt: null,
      archived: false,
    };

    expect(resolveNotificationLink(item)).toEqual({
      href: "/agenda/concerto%2F12",
      external: false,
    });
  });

  it("opens registration expired notifications on associate edit", () => {
    const item: NotificationItem = {
      id: 3,
      type: "registration_expired",
      title: "Cadastro vencido",
      body: "Maria Silva",
      targetUrl: null,
      payload: { associateId: "42" },
      actorUserId: null,
      createdAt: "2026-11-07T12:00:00Z",
      readAt: null,
      archived: false,
    };

    expect(resolveNotificationLink(item)).toEqual({
      href: "/gestao/associados?associado=42&modo=editar",
      external: false,
    });
  });

  it("opens enrollment expiry notices on the enrollment page for staff", () => {
    const item: NotificationItem = {
      id: 6,
      type: "registration_expired",
      title: "Matrícula vencida",
      body: "Renove",
      targetUrl: "/gestao/secretaria/matriculas/8",
      payload: { enrollmentId: 8 },
      actorUserId: null,
      createdAt: "2026-11-07T12:00:00Z",
      readAt: null,
      archived: false,
    };
    expect(resolveNotificationLink(item)).toEqual({
      href: "/gestao/secretaria/matriculas/8",
      external: false,
    });
  });

  it("opens registration expiring on atualizar cadastro", () => {
    const item: NotificationItem = {
      id: 5,
      type: "registration_expiring",
      title: "A vencer",
      body: "Renove",
      targetUrl: "/atualizar-cadastro",
      payload: {},
      actorUserId: null,
      createdAt: "2026-11-07T12:00:00Z",
      readAt: null,
      archived: false,
    };
    expect(resolveNotificationLink(item)).toEqual({
      href: "/atualizar-cadastro",
      external: false,
    });
  });

  it("opens registration inactive notifications on atualizar cadastro", () => {
    const item: NotificationItem = {
      id: 4,
      type: "registration_inactive",
      title: "Cadastro inativo",
      body: "Entre em contato com a secretaria.",
      targetUrl: null,
      payload: {},
      actorUserId: null,
      createdAt: "2026-11-07T12:00:00Z",
      readAt: null,
      archived: false,
    };

    expect(resolveNotificationLink(item)).toEqual({
      href: "/atualizar-cadastro",
      external: false,
    });
  });

  it("opens document awareness decline on gestão viewer", () => {
    const item: NotificationItem = {
      id: 20,
      type: "admin_message",
      title: "Ciência não aceita",
      body: "Thomaz não concordou.",
      targetUrl: "/gestao/secretaria/documentos/57/editar",
      payload: { documentId: 57, userId: 3 },
      actorUserId: 3,
      createdAt: "2026-12-18T12:00:00Z",
      readAt: null,
      archived: false,
    };

    expect(resolveNotificationLink(item)).toEqual({
      href: "/gestao/secretaria/documentos?aba=documentos&documento=57",
      external: false,
    });
  });

  it("opens signup approval from targetUrl when payload omits userId", () => {
    const item: NotificationItem = {
      id: 22,
      type: "signup_approval_pending",
      title: "Cadastro aguardando aprovação",
      body: "Analise.",
      targetUrl: "/gestao/usuarios?conta=46&modo=ver",
      payload: null,
      actorUserId: 1,
      createdAt: "2026-12-22T12:00:00Z",
      readAt: null,
      archived: false,
    };

    expect(resolveNotificationLink(item)).toEqual({
      href: "/gestao/associados?conta=46&modo=ver",
      external: false,
    });
  });

  it("opens signup approval on associados gestão", () => {
    const item: NotificationItem = {
      id: 21,
      type: "signup_approval_pending",
      title: "Cadastro pendente",
      body: "Analise a solicitação.",
      targetUrl: "/gestao/usuarios?conta=46&modo=ver",
      payload: { userId: 46 },
      actorUserId: 1,
      createdAt: "2026-12-22T12:00:00Z",
      readAt: null,
      archived: false,
    };

    expect(resolveNotificationLink(item)).toEqual({
      href: "/gestao/associados?conta=46&modo=ver",
      external: false,
    });
  });

  it("opens repertoire notifications in the score playground", () => {
    const item: NotificationItem = {
      id: 2,
      type: "repertoire_song_created",
      title: "Nova música no repertório",
      body: "Linda Demais",
      targetUrl: "/score_playground",
      payload: { songId: 8 },
      actorUserId: 1,
      createdAt: "2026-11-06T12:00:00Z",
      readAt: null,
      archived: false,
    };

    expect(resolveNotificationLink(item)).toEqual({
      href: "/score_playground",
      external: false,
    });
  });
});
