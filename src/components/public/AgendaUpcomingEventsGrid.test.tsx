/** @vitest-environment jsdom */

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import {
  AgendaEventPreviewFrame,
  AgendaUpcomingEventsGrid,
} from "./AgendaUpcomingEventsGrid";

afterEach(() => cleanup());

describe("AgendaUpcomingEventsGrid", () => {
  it("usa a mesma grade lg:grid-cols-2 da listagem /agenda", () => {
    const { container } = render(
      <AgendaUpcomingEventsGrid>
        <p>Card</p>
      </AgendaUpcomingEventsGrid>,
    );
    const grid = container.firstElementChild;
    expect(grid?.className).toContain("lg:grid-cols-2");
    expect(grid?.className).toContain("gap-6");
  });
});

describe("AgendaEventPreviewFrame", () => {
  it("limita a prévia à largura de um card na agenda (max-w-6xl + uma coluna)", () => {
    render(
      <AgendaEventPreviewFrame>
        <article aria-label="prévia">Evento</article>
      </AgendaEventPreviewFrame>,
    );
    const preview = screen.getByRole("article", { name: "prévia" });
    const column = preview.parentElement;
    const grid = column?.parentElement;
    const frame = grid?.parentElement;
    expect(frame?.className).toContain("max-w-6xl");
    expect(grid?.className).toContain("lg:grid-cols-2");
    expect(column?.className).toContain("min-w-0");
  });
});