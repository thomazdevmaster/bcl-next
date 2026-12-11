/** @vitest-environment jsdom */

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import type { Presentation } from "@/domains/presentations/types";

import { AgendaEventView } from "./AgendaEventView";

const event: Presentation = {
  id: 3,
  title: "Apresentação de Natal",
  venue: "Praça",
  startsAt: "2099-12-25T22:00:00.000Z",
  repertoireIds: [],
  isPublic: true,
  status: "scheduled",
  createdAt: "2099-01-01T00:00:00.000Z",
  updatedAt: "2099-01-01T00:00:00.000Z",
};

afterEach(() => cleanup());

describe("AgendaEventView", () => {
  it("volta à gestão quando voltar veio da prévia de publicação", () => {
    const returnPath =
      "/gestao/secretaria/agenda-interna/8?secao=publicacao";
    render(<AgendaEventView event={event} returnPath={returnPath} />);

    const back = screen.getByRole("link", { name: /Voltar à gestão/i });
    expect(back.getAttribute("href")).toBe(returnPath);
  });

  it("volta à agenda por padrão", () => {
    render(<AgendaEventView event={event} />);
    expect(
      screen.getByRole("link", { name: /Voltar à agenda/i }).getAttribute("href"),
    ).toBe("/agenda");
  });

  it("exibe a capa inteira sem recorte (object-contain)", () => {
    const { container } = render(
      <AgendaEventView
        event={{
          ...event,
          coverUrl: "https://api.bandacarmelitana.org/files/media/capa.jpg",
        }}
      />,
    );
    const img = container.querySelector("img");
    expect(img).toBeTruthy();
    expect(img?.className).toContain("object-contain");
    expect(img?.className).not.toContain("object-cover");
  });
});