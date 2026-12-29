// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { LegalFooterLinks } from "./LegalFooterLinks";

describe("LegalFooterLinks", () => {
  afterEach(cleanup);

  it("keepsLayoutGapsWhenExtraClassNameIsPassed", () => {
    render(<LegalFooterLinks className="mt-3" />);
    const nav = document.querySelector("nav");
    expect(nav?.className).toContain("gap-x-4");
    expect(nav?.className).toContain("sm:gap-x-6");
    expect(nav?.className).toContain("mt-3");
  });
});