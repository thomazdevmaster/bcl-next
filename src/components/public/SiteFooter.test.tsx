// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ThemeProvider } from "@/contexts/ThemeContext";

import { ApplicationFooter } from "./ApplicationFooter";

function renderFooter() {
  window.localStorage.setItem("app.theme", "light");
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: () => ({
      matches: false,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }),
  });
  return render(
    <ThemeProvider>
      <ApplicationFooter />
    </ThemeProvider>,
  );
}

describe("ApplicationFooter", () => {
  afterEach(cleanup);

  it("showsCollapsedCnpjTransparencyButtonAndBrand", () => {
    renderFooter();

    expect(screen.getByText("20.408.324/0001-70")).toBeTruthy();
    expect(
      screen.getByRole("link", { name: /Ver documentos de transparência/i }),
    ).toBeTruthy();
    const brandLink = screen.getByRole("link", {
      name: /LinkedIn \(abre em nova aba\)/i,
    });
    expect(brandLink.getAttribute("href")).toBe(
      "https://www.linkedin.com/in/thomaz-flanklin-dev/",
    );
    expect(screen.getByRole("img", { name: /TF-Dev — thomazFranklinDev/i })).toBeTruthy();
    expect(screen.getByText(/Todos os direitos reservados/)).toBeTruthy();
  });

  it("expandsLegalSectionOnMobileSwipeUp", () => {
    renderFooter();
    const footer = document.querySelector("footer")!;
    const panel = document.getElementById("site-footer-expanded-panel")!;
    expect(panel.getAttribute("data-expanded")).toBe("false");

    fireEvent.touchStart(footer, { touches: [{ clientY: 200 }] });
    fireEvent.touchEnd(footer, { changedTouches: [{ clientY: 120 }] });

    expect(panel.getAttribute("data-expanded")).toBe("true");
    expect(footer.getAttribute("data-footer-expanded")).toBe("true");
  });
});