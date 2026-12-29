// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ThemeProvider } from "@/contexts/ThemeContext";

import { TfDevBrandMark } from "./TfDevBrandMark";

describe("TfDevBrandMark", () => {
  afterEach(cleanup);

  it("usesLightLogoInLightTheme", () => {
    window.localStorage.setItem("app.theme", "light");
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: () => ({
        matches: false,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      }),
    });
    render(
      <ThemeProvider>
        <TfDevBrandMark size="footer" />
      </ThemeProvider>,
    );
    const img = screen.getByRole("img", {
      name: /TF-Dev — thomazFranklinDev Software Solutions/i,
    });
    expect(img.getAttribute("src")).toContain("logo-fundo-claro.png");
  });
});