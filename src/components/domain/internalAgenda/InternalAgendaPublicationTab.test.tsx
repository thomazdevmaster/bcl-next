/** @vitest-environment jsdom */

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { InternalAgendaItemDetail } from "@/domains/internalAgenda/types";

import { InternalAgendaPublicationTab } from "./InternalAgendaPublicationTab";

const item: InternalAgendaItemDetail = {
  id: 8,
  title: "Apresentação E2E",
  status: "draft",
  visibility: "internal",
  startsAt: "2026-12-28T22:00:00.000Z",
  venue: "Praça BCL",
  participantCount: 1,
  updatedAt: "2026-01-01T00:00:00.000Z",
  categoryId: 2,
  category: {
    id: 2,
    name: "Apresentação/concerto",
    slug: "apresentacao",
    icon: "theater_comedy",
    presenceRequired: false,
    usesRepertoire: true,
    usesThemeAudio: true,
  },
};

afterEach(() => cleanup());

describe("InternalAgendaPublicationTab", () => {
  it("envolve a prévia no mesmo enquadramento da listagem /agenda", () => {
    const { container } = render(
      <InternalAgendaPublicationTab
        itemId={8}
        item={item}
        canUpdate
        listHref="/gestao/secretaria/agenda-interna"
        onBack={vi.fn()}
        onPublish={vi.fn()}
      />,
    );

    expect(screen.getByRole("heading", { name: /Prévia na agenda/i })).toBeTruthy();
    expect(screen.getByText("Apresentação E2E")).toBeTruthy();

    const frame = container.querySelector(".max-w-6xl");
    expect(frame).toBeTruthy();
    expect(frame?.querySelector(".lg\\:grid-cols-2")).toBeTruthy();

    const details = screen.getByRole("link", { name: /Ver detalhes/i });
    expect(details.getAttribute("href")).toContain("/agenda/8");
    expect(details.getAttribute("href")).toContain("voltar=");
    expect(decodeURIComponent(details.getAttribute("href") ?? "")).toContain(
      "secao=publicacao",
    );
  });

  it("bloqueia publicar evento interno sem participantes", () => {
    const onPublish = vi.fn();
    render(
      <InternalAgendaPublicationTab
        itemId={8}
        item={{ ...item, participantCount: 0 }}
        canUpdate
        listHref="/gestao/secretaria/agenda-interna"
        onBack={vi.fn()}
        onPublish={onPublish}
      />,
    );

    const publish = screen.getByRole("button", { name: /Publicar/i });
    expect((publish as HTMLButtonElement).disabled).toBe(true);
    expect(
      screen.getByText(/exige ao menos um participante/i),
    ).toBeTruthy();
    expect(onPublish).not.toHaveBeenCalled();
  });
});
