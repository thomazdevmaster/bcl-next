// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DocumentTipTapEditor } from "./DocumentTipTapEditor";

vi.mock("@/domains/documents/globalVariableApi", () => ({
  listDocumentGlobalVariables: vi.fn().mockResolvedValue([]),
}));

describe("DocumentTipTapEditor links", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    HTMLDialogElement.prototype.showModal ??= function showModal(
      this: HTMLDialogElement,
    ) {
      this.open = true;
    };
    HTMLDialogElement.prototype.close ??= function close(
      this: HTMLDialogElement,
    ) {
      this.open = false;
    };
    const rect = {
      x: 0,
      y: 0,
      width: 0,
      height: 0,
      top: 0,
      left: 0,
      bottom: 0,
      right: 0,
      toJSON() {
        return this;
      },
    } as DOMRect;
    const rects = {
      length: 1,
      0: rect,
      item: () => rect,
      [Symbol.iterator]: function* iterator() {
        yield rect;
      },
    } as unknown as DOMRectList;
    const polyfillRects = function polyfillRects(this: Node) {
      return rects;
    };
    const polyfillBox = function polyfillBox(this: Node) {
      return rect;
    };
    Object.defineProperty(Node.prototype, "getClientRects", {
      configurable: true,
      value: polyfillRects,
    });
    Object.defineProperty(Node.prototype, "getBoundingClientRect", {
      configurable: true,
      value: polyfillBox,
    });
    Range.prototype.getClientRects = () => rects;
    Range.prototype.getBoundingClientRect = () => rect;
    window.matchMedia = () =>
      ({
        matches: true,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }) as unknown as MediaQueryList;
  });

  it("abre o diálogo de link com texto visível e endereço", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <DocumentTipTapEditor
        value="<p>Política da banda</p>"
        onChange={onChange}
      />,
    );

    const insertLink = await screen.findByRole("button", {
      name: "Inserir link",
    });
    await user.click(insertLink);

    expect(
      await screen.findByRole("dialog", { name: "Inserir link" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("textbox", { name: /Texto visível/ }),
    ).toBeTruthy();
    expect(screen.getByRole("textbox", { name: /Endereço/ })).toBeTruthy();

    await user.type(
      screen.getByRole("textbox", { name: /Texto visível/ }),
      "clique aqui",
    );
    await user.type(
      screen.getByRole("textbox", { name: /Endereço/ }),
      "google.com",
    );
    const dialog = screen.getByRole("dialog", { name: "Inserir link" });
    await user.click(within(dialog).getByRole("button", { name: "Inserir link" }));

    await waitFor(() => {
      const html = onChange.mock.calls.at(-1)?.[0] as string | undefined;
      expect(html).toContain('href="https://google.com"');
      expect(html).toContain('target="_blank"');
      expect(html).toContain("clique aqui");
    });
  });
});
