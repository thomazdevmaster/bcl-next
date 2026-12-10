/** @vitest-environment jsdom */

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { InternalAgendaViewCloseBar } from "./InternalAgendaViewCloseBar";

afterEach(() => cleanup());

describe("InternalAgendaViewCloseBar", () => {
  it("links back to agenda interna list", () => {
    render(<InternalAgendaViewCloseBar />);
    const link = screen.getByRole("link", { name: /Fechar/i });
    expect(link.getAttribute("href")).toBe("/gestao/secretaria/agenda-interna");
  });
});