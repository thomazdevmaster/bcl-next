// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BrandLogo } from "@/components/shared/BrandLogo";
import { PortalBrandingProvider } from "@/contexts/PortalBrandingContext";

describe("BrandLogo", () => {
  it("renderiza o brasão com fundo ink para contraste no tema claro", () => {
    const { container } = render(
      <PortalBrandingProvider>
        <BrandLogo emphasis />
      </PortalBrandingProvider>,
    );
    const wrapper = container.firstElementChild;
    expect(wrapper?.className).toContain("bg-[var(--color-ink)]");
    expect(wrapper?.className).toContain("ring-2");
    expect(container.querySelector("img")).not.toBeNull();
  });
});