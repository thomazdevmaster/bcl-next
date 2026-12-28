// @vitest-environment jsdom
import { render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { TableCellTruncatedContent } from "./TableCellTruncatedContent";

describe("TableCellTruncatedContent", () => {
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

  it("aplica truncamento em uma linha", () => {
    const { container } = render(
      <TableCellTruncatedContent>Texto longo</TableCellTruncatedContent>,
    );
    const wrapper = container.firstElementChild as HTMLDivElement;
    expect(wrapper.className).toContain("truncate");
    expect(wrapper.className).toContain("whitespace-nowrap");
  });

  it("define title só quando o conteúdo transborda a largura", async () => {
    const { container } = render(
      <TableCellTruncatedContent>
        Endereço completo que não cabe na coluna
      </TableCellTruncatedContent>,
    );
    const wrapper = container.firstElementChild as HTMLDivElement;

    Object.defineProperty(wrapper, "clientWidth", {
      configurable: true,
      value: 80,
    });
    Object.defineProperty(wrapper, "scrollWidth", {
      configurable: true,
      value: 240,
    });
    Object.defineProperty(wrapper, "clientHeight", {
      configurable: true,
      value: 20,
    });
    Object.defineProperty(wrapper, "scrollHeight", {
      configurable: true,
      value: 20,
    });

    resizeCallback?.([], {} as ResizeObserver);

    await waitFor(() => {
      expect(wrapper.title).toBe(
        "Endereço completo que não cabe na coluna",
      );
    });
  });

  it("não define title quando o texto cabe na célula", async () => {
    const { container } = render(
      <TableCellTruncatedContent>Ok</TableCellTruncatedContent>,
    );
    const wrapper = container.firstElementChild as HTMLDivElement;

    Object.defineProperty(wrapper, "clientWidth", {
      configurable: true,
      value: 200,
    });
    Object.defineProperty(wrapper, "scrollWidth", {
      configurable: true,
      value: 40,
    });
    Object.defineProperty(wrapper, "clientHeight", {
      configurable: true,
      value: 20,
    });
    Object.defineProperty(wrapper, "scrollHeight", {
      configurable: true,
      value: 20,
    });

    resizeCallback?.([], {} as ResizeObserver);

    await waitFor(() => {
      expect(wrapper.title).toBe("");
    });
  });
});