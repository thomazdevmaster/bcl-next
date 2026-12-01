// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { PresentationTypeBadge } from "./PresentationTypeBadge";

describe("PresentationTypeBadge", () => {
  afterEach(cleanup);

  it("showsTheTypeAndKeepsItsOptionalIconDecorative", () => {
    render(
      <PresentationTypeBadge
        eventType={{ name: "Encontro", icon: "groups" }}
      />,
    );

    expect(screen.getByText("Encontro")).toBeTruthy();
    expect(screen.getByText("groups").getAttribute("aria-hidden")).toBe("true");
  });

  it("rendersTheTypeWithoutAnIcon", () => {
    render(<PresentationTypeBadge eventType={{ name: "Outros" }} />);

    expect(screen.getByText("Outros")).toBeTruthy();
    expect(screen.queryByText("groups")).toBeNull();
  });

  it("allowsLongTypeNamesToWrapInsideThePill", () => {
    const { container } = render(
      <PresentationTypeBadge
        eventType={{ name: "Apresentação/concerto", icon: "event" }}
      />,
    );

    const pill = container.querySelector("span.inline-flex");
    expect(pill?.className).toContain("max-w-full");
    expect(screen.getByText("Apresentação/concerto").className).toContain(
      "break-words",
    );
  });
});
