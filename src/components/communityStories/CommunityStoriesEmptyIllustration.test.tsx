// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { CommunityStoriesEmptyIllustration } from "./CommunityStoriesEmptyIllustration";

afterEach(() => {
  cleanup();
});

describe("CommunityStoriesEmptyIllustration", () => {
  it("renderiza ilustração acessível como decoração", () => {
    const { container } = render(<CommunityStoriesEmptyIllustration />);
    const svg = container.querySelector("svg");
    expect(svg).toBeTruthy();
    expect(svg?.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelector("#bcl-empty-tear")).toBeTruthy();
  });
});