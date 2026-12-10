// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BrandLogo } from "@/components/shared/BrandLogo";

describe("BrandLogo", () => {
  it("renderiza o brasão com fundo ink para contraste no tema claro", () => {
    const { container } = render(<BrandLogo emphasis />);
    const wrapper = container.firstElementChild;
    expect(wrapper?.className).toContain("bg-[var(--color-ink)]");
    expect(wrapper?.className).toContain("ring-2");
    expect(container.querySelector("img")).not.toBeNull();
  });
});