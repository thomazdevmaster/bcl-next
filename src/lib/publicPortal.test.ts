import { describe, expect, it } from "vitest";

import type { Presentation } from "@/domains/presentations/types";
import type { MediaPost } from "@/domains/media/types";
import {
  formatPresentationWhen,
  formatAgendaMonthGroupLabel,
  formatAgendaTimelineWhen,
  groupPresentationsByMonth,
  latestPublishedMediaPosts,
  orderMediaPosts,
  isUpcomingPortalPresentation,
  pastPublicPresentations,
  presentationDateParts,
  presentationShowsCancelledOnAgenda,
} from "./publicPortal";

const mediaPost = (
  id: number,
  publishedAt: string,
  status: MediaPost["status"] = "published",
): MediaPost => ({
  id,
  title: `Post ${id}`,
  slug: `post-${id}`,
  excerpt: "",
  body: "",
  kind: "article",
  status,
  createdAt: publishedAt,
  updatedAt: publishedAt,
  publishedAt,
});

describe("agenda timeline grouping", () => {
  const presentation = (id: number, startsAt: string): Presentation => ({
    id,
    title: `Evento ${id}`,
    venue: "Sede",
    startsAt,
    repertoireIds: [],
    isPublic: true,
    status: "scheduled",
    createdAt: startsAt,
    updatedAt: startsAt,
  });

  it("groups events by calendar month in São Paulo", () => {
    expect(formatAgendaMonthGroupLabel("2099-12-20T19:00:00.000Z")).toBe(
      "Dezembro de 2099",
    );
    const groups = groupPresentationsByMonth([
      presentation(1, "2099-11-28T19:00:00.000Z"),
      presentation(2, "2099-12-05T19:00:00.000Z"),
      presentation(3, "2099-12-20T19:00:00.000Z"),
    ]);
    expect(groups).toHaveLength(2);
    expect(groups[0]?.monthLabel).toBe("Novembro de 2099");
    expect(groups[0]?.events.map((e) => e.id)).toEqual([1]);
    expect(groups[1]?.events.map((e) => e.id)).toEqual([2, 3]);
  });

  it("formats timeline when label with day and time", () => {
    expect(formatAgendaTimelineWhen("2026-11-20T22:00:00.000Z")).toBe(
      "20 nov · 19:00",
    );
  });
});

describe("formatPresentationWhen", () => {
  it("displays presentation times in Brasília time", () => {
    expect(formatPresentationWhen("2026-11-20T22:00:00.000Z")).toContain(
      "19:00",
    );
    expect(presentationDateParts("2026-11-20T22:00:00.000Z")).toEqual({
      day: "20",
      month: "nov",
      time: "19:00",
    });
  });
});

describe("cancelled agenda visibility", () => {
  const cancelled = (startsAt: string): Presentation => ({
    id: 9,
    createdAt: startsAt,
    updatedAt: startsAt,
    title: "Cancelado",
    venue: "Sede",
    startsAt,
    repertoireIds: [],
    isPublic: true,
    status: "cancelled",
    cancellationReason: "Chuva forte na região.",
  });

  it("keeps cancelled events on upcoming until the day after the event", () => {
    const startsAt = "2026-12-10T22:00:00.000Z";
    const duringGrace = Date.parse("2026-12-11T20:00:00.000Z");
    const afterGrace = Date.parse("2026-12-13T03:00:00.000Z");
    const event = cancelled(startsAt);
    expect(presentationShowsCancelledOnAgenda(event, duringGrace)).toBe(true);
    expect(isUpcomingPortalPresentation(event, duringGrace)).toBe(true);
    expect(presentationShowsCancelledOnAgenda(event, afterGrace)).toBe(false);
    expect(isUpcomingPortalPresentation(event, afterGrace)).toBe(false);
  });

  it("excludes grace-period cancelled events from past list", () => {
    const event = cancelled("2020-01-01T12:00:00.000Z");
    const now = Date.parse("2020-01-02T12:00:00.000Z");
    expect(pastPublicPresentations([event], now)).toEqual([]);
    expect(isUpcomingPortalPresentation(event, now)).toBe(true);
  });
});

describe("pastPublicPresentations", () => {
  it("sorts past events newest first and excludes future events", () => {
    const item = (id: number, startsAt: string): Presentation => ({
      id,
      createdAt: startsAt,
      updatedAt: startsAt,
      title: `Evento ${id}`,
      venue: "Sede",
      startsAt,
      repertoireIds: [],
      isPublic: true,
      status: "scheduled",
    });

    expect(
      pastPublicPresentations(
        [
          item(1, "2020-01-01T00:00:00.000Z"),
          item(2, "2030-01-01T00:00:00.000Z"),
          item(3, "2025-01-01T00:00:00.000Z"),
        ],
        Date.parse("2026-01-01T00:00:00.000Z"),
      ).map(({ id }) => id),
    ).toEqual([3, 1]);
  });
});

describe("media post ordering", () => {
  it("applies explicit order first, puts unranked posts last, then sorts by date", () => {
    const posts = [
      mediaPost(1, "2024-01-01T00:00:00Z"),
      mediaPost(2, "2026-01-01T00:00:00Z"),
      mediaPost(3, "2025-01-01T00:00:00Z"),
      mediaPost(4, "2023-01-01T00:00:00Z"),
    ];

    expect(orderMediaPosts(posts, ["3", "1"]).map(({ id }) => id)).toEqual([
      3, 1, 2, 4,
    ]);
    expect(orderMediaPosts(posts).map(({ id }) => id)).toEqual([2, 3, 1, 4]);
  });

  it("returns published posts newest first", () => {
    expect(
      latestPublishedMediaPosts([
        mediaPost(1, "2024-01-01T00:00:00Z"),
        mediaPost(2, "2026-01-01T00:00:00Z"),
        mediaPost(3, "2025-01-01T00:00:00Z", "draft"),
      ]).map(({ id }) => id),
    ).toEqual([2, 1]);
  });
});
