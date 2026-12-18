/** @vitest-environment jsdom */

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { IconTooltip } from "./IconTooltip";

describe("IconTooltip", () => {
  it("renderiza tooltip no body ao focar o gatilho", () => {
    render(
      <IconTooltip label="Texto de ajuda">
        <button type="button" aria-label="Ajuda">
          ?
        </button>
      </IconTooltip>,
    );
    expect(screen.queryByRole("tooltip")).toBeNull();
    fireEvent.focus(screen.getByLabelText("Ajuda"));
    const tooltip = screen.getByRole("tooltip");
    expect(tooltip.textContent).toBe("Texto de ajuda");
    expect(tooltip.parentElement?.tagName).toBe("BODY");
    expect(screen.getByLabelText("Ajuda").getAttribute("aria-describedby")).toBe(
      tooltip.id,
    );
  });
});