// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { Presentation } from "@/domains/presentations/types";

import { PresentationEventCard } from "./PresentationEventCard";

const event: Presentation = {
  id: 1,
  createdAt: "2099-01-01T00:00:00.000Z",
  updatedAt: "2099-01-01T00:00:00.000Z",
  title: "Concerto de primavera",
  venue: "Coreto central",
  startsAt: "2099-09-12T19:00:00.000Z",
  repertoireIds: [],
  isPublic: true,
  status: "scheduled",
  eventType: { id: 3, name: "Apresentação/concerto", icon: "music_note" },
};

describe("PresentationEventCard", () => {
  afterEach(cleanup);

  it("showsEventTypeOnPublicAgendaCardWithItsOptionalIcon", () => {
    render(<PresentationEventCard event={event} />);

    expect(screen.getByText("Apresentação/concerto")).toBeTruthy();
    expect(screen.getByText("music_note")).toBeTruthy();
  });

  it("stacksTypeBadgeAboveDetailsLinkSoLongLabelsDoNotOverlap", () => {
    const { container } = render(<PresentationEventCard event={event} />);

    const footer = container.querySelector(".mt-4.flex.flex-col");
    expect(footer).toBeTruthy();
    expect(footer?.className).toContain("items-start");
    expect(footer?.className).toContain("gap-3");
    expect(
      screen.getByRole("link", { name: /Ver detalhes/ }).getAttribute("href"),
    ).toBe("/agenda/1");
    expect(screen.getByText("Apresentação/concerto")).toBeTruthy();
  });

  it("rendersEventsWithoutATypeSnapshot", () => {
    render(
      <PresentationEventCard event={{ ...event, eventType: undefined }} />,
    );

    expect(screen.getByRole("heading", { name: event.title })).toBeTruthy();
    expect(screen.queryByText("Apresentação/concerto")).toBeNull();
  });

  it("featuresTheNextHomeEventWithDateVenueAndAgendaLink", () => {
    render(
      <PresentationEventCard event={event} compact featured layout="home" />,
    );

    expect(screen.getByText("Próximo compromisso")).toBeTruthy();
    expect(screen.getByRole("heading", { name: event.title })).toBeTruthy();
    expect(screen.getByText("Coreto central")).toBeTruthy();
    expect(screen.getByText("Apresentação/concerto")).toBeTruthy();
    expect(screen.getByRole("link", { name: /Ver na agenda/ }).getAttribute("href")).toBe(
      "/agenda/1",
    );
  });

  it("keepsCompactHomeCardFocusedOnEventDetails", () => {
    render(<PresentationEventCard event={event} compact layout="home" />);

    expect(screen.getByRole("heading", { name: event.title })).toBeTruthy();
    expect(screen.getByText("Coreto central")).toBeTruthy();
    expect(screen.queryByText("Apresentação/concerto")).toBeNull();
  });

  it("keepsVerDetalhesLinkEvenWhenPresentationIdIsNotLinkedYet", () => {
    render(
      <PresentationEventCard
        event={{ ...event, id: 0 }}
      />,
    );
    expect(
      screen.getByRole("link", { name: /Ver detalhes/ }).getAttribute("href"),
    ).toBe("/agenda/0");
  });

  it("uses detailsHref when provided for preview flows", () => {
    render(
      <PresentationEventCard
        event={event}
        detailsHref="/agenda/1?voltar=%2Fgestao%2Fsecretaria%2Fagenda-interna%2F8"
      />,
    );
    expect(
      screen.getByRole("link", { name: /Ver detalhes/ }).getAttribute("href"),
    ).toBe("/agenda/1?voltar=%2Fgestao%2Fsecretaria%2Fagenda-interna%2F8");
  });

  it("showsCancelledBadgeOnUpcomingAgendaCard", () => {
    const duringGrace = Date.parse("2099-09-13T12:00:00.000Z");
    vi.useFakeTimers();
    vi.setSystemTime(duringGrace);
    render(
      <PresentationEventCard
        event={{
          ...event,
          status: "cancelled",
          cancellationReason: "Motivo de teste",
        }}
      />,
    );
    expect(screen.getByText("Cancelado")).toBeTruthy();
    vi.useRealTimers();
  });
});
