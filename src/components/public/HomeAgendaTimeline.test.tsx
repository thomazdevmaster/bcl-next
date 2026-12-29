// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { defaultHomepage } from "@/domains/homepage/types";
import type { Presentation } from "@/domains/presentations/types";

import { HomeAgendaTimeline } from "./HomeAgendaTimeline";

const timelineSection = defaultHomepage().sections.find(
  (section) => section.type === "timeline",
);
if (!timelineSection || timelineSection.type !== "timeline") {
  throw new Error("timeline section missing");
}

const event = (
  id: number,
  title: string,
  startsAt: string,
  coverUrl?: string,
): Presentation => ({
  id,
  title,
  venue: "Praça da Matriz",
  startsAt,
  repertoireIds: [],
  isPublic: true,
  status: "scheduled",
  createdAt: startsAt,
  updatedAt: startsAt,
  eventType: { id: 1, name: "Apresentação", icon: "event" },
  coverUrl,
});

describe("HomeAgendaTimeline", () => {
  afterEach(cleanup);

  it("rendersNarrowMonthGroupedTimelineWithCover", () => {
    render(
      <HomeAgendaTimeline
        section={timelineSection}
        events={[
          event(
            1,
            "Concerto de Natal",
            "2099-12-20T19:00:00.000Z",
            "http://localhost:8089/files/media/cover.jpg",
          ),
        ]}
        loading={false}
        className="col-span-full"
      />,
    );

    expect(screen.getByRole("heading", { level: 3, name: "Concerto de Natal" })).toBeTruthy();
    expect(screen.getByText("Dezembro de 2099")).toBeTruthy();
    expect(document.querySelector("[data-home-timeline] img")).toBeTruthy();
    expect(document.querySelector("[data-home-timeline-spine]")).toBeTruthy();
    expect(screen.getByText("Apresentação")).toBeTruthy();
  });
});