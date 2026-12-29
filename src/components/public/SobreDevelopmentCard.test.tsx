// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ThemeProvider } from "@/contexts/ThemeContext";

import { SobreDevelopmentCard } from "./SobreDevelopmentCard";

describe("SobreDevelopmentCard", () => {
  afterEach(cleanup);

  it("rendersBrandCopyAndExternalLinks", () => {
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
        <SobreDevelopmentCard />
      </ThemeProvider>,
    );

    expect(
      screen.getByRole("heading", { name: "TF-Dev — Software Solutions" }),
    ).toBeTruthy();
    expect(screen.getByText(/Thomaz Franklin \(thomazFranklinDev\)/)).toBeTruthy();
    expect(screen.getAllByRole("link", { name: /LinkedIn/i }).length).toBeGreaterThan(0);
    expect(screen.getByRole("link", { name: /GitHub/i }).getAttribute("href")).toBe(
      "https://github.com/thomazdevmaster",
    );
  });
});