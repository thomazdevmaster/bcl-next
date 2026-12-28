// @vitest-environment jsdom
import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { RoleBadges } from "./AssociateTableBadges";

describe("RoleBadges", () => {
  let resizeCallback: ResizeObserverCallback | null = null;

  beforeEach(() => {
    resizeCallback = null;
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: ResizeObserverCallback) {
          resizeCallback = callback;
        }
        observe() {
          queueMicrotask(() => {
            resizeCallback?.([], this as unknown as ResizeObserver);
          });
        }
        disconnect() {}
        unobserve() {}
      },
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("mantém perfis em uma única linha sem quebra", () => {
    const { container } = render(
      <RoleBadges
        roles={[
          "amigos",
          "aluno",
          "musico",
          "socio",
          "secretario",
          "maestro",
          "admin",
        ]}
      />,
    );
    const viewport = container.firstElementChild as HTMLElement;
    expect(viewport.className).toContain("overflow-hidden");
    expect(screen.getByText("Amigos")).toBeTruthy();
    expect(screen.getByText("Administrador")).toBeTruthy();
  });

  it("exibe tooltip com todos os perfis quando o conteúdo não cabe na coluna", async () => {
    const { container } = render(
      <RoleBadges roles={["amigos", "musico", "maestro", "admin"]} />,
    );
    const viewport = container.firstElementChild as HTMLElement;
    const content = viewport.firstElementChild as HTMLElement;

    Object.defineProperty(viewport, "clientWidth", {
      configurable: true,
      value: 80,
    });
    Object.defineProperty(content, "scrollWidth", {
      configurable: true,
      value: 320,
    });

    resizeCallback?.([], {} as ResizeObserver);

    await waitFor(() => {
      expect(viewport.title).toBe("Amigos, Músico, Maestro, Administrador");
    });
  });
});