/** @vitest-environment jsdom */

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DocumentAwarenessDeclineBadge } from "./DocumentAwarenessDeclineBadge";

describe("DocumentAwarenessDeclineBadge", () => {
  it("mostra contagem em badge com tooltip", () => {
    render(
      <DocumentAwarenessDeclineBadge
        record={{ requiresAwareness: true, awarenessDeclinedCount: 2 }}
      />,
    );
    expect(screen.getByText("2")).toBeTruthy();
    fireEvent.focus(screen.getByLabelText("2 recusas de aceite obrigatório"));
    expect(screen.getByRole("tooltip").textContent).toBe(
      "2 destinatários não concordaram com o aceite obrigatório.",
    );
  });

  it("oculta badge sem recusas", () => {
    const { container } = render(
      <DocumentAwarenessDeclineBadge
        record={{ requiresAwareness: true, awarenessDeclinedCount: 0 }}
      />,
    );
    expect(container.firstChild).toBeNull();
  });
});