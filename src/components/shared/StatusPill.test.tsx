// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { StatusPill } from "./StatusPill";

describe("StatusPill", () => {
  it("renderiza o rótulo com tons do tema", () => {
    const { rerender } = render(<StatusPill tone="warning">Pendente</StatusPill>);
    expect(screen.getByText("Pendente")).toBeTruthy();

    rerender(<StatusPill tone="success">Ativa</StatusPill>);
    expect(screen.getByText("Ativa").className).toMatch(/var\(--success\)/);
  });
});