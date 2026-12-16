// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DocumentLinkDialog } from "./DocumentLinkDialog";

describe("DocumentLinkDialog", () => {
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
  });

  it("exige texto visível e endereço, sem mostrar a URL no rótulo", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <DocumentLinkDialog
        open
        editing={false}
        defaultText=""
        defaultHref=""
        onClose={vi.fn()}
        onSubmit={onSubmit}
      />,
    );

    expect(screen.getByRole("dialog", { name: "Inserir link" })).toBeTruthy();
    expect(screen.getByRole("textbox", { name: /Texto visível/ })).toBeTruthy();
    expect(screen.getByRole("textbox", { name: /Endereço/ })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Inserir link" }));
    await waitFor(() => {
      expect(screen.getByText("Informe o texto visível do link.")).toBeTruthy();
    });
    expect(onSubmit).not.toHaveBeenCalled();

    await user.type(
      screen.getByRole("textbox", { name: /Texto visível/ }),
      "clique aqui",
    );
    await user.type(
      screen.getByRole("textbox", { name: /Endereço/ }),
      "google.com",
    );
    await user.click(screen.getByRole("button", { name: "Inserir link" }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        { text: "clique aqui", href: "google.com" },
        expect.anything(),
      );
    });
  });

  it("na edição valida o conteúdo ao abrir e permite remover o link", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    render(
      <DocumentLinkDialog
        open
        editing
        defaultText="clique aqui"
        defaultHref="javascript:alert(1)"
        onClose={vi.fn()}
        onSubmit={vi.fn()}
        onRemove={onRemove}
      />,
    );

    await waitFor(() => {
      expect(
        screen.getByText(
          "Use um endereço válido, como google.com, https://… ou /privacidade.",
        ),
      ).toBeTruthy();
    });

    await user.click(screen.getByRole("button", { name: "Remover link" }));
    expect(onRemove).toHaveBeenCalledTimes(1);
  });
});
