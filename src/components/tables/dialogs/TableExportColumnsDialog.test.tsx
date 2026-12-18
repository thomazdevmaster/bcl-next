/** @vitest-environment jsdom */

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { TableExportColumnsDialog } from "./TableExportColumnsDialog";

describe("TableExportColumnsDialog", () => {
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

  it("confirms only the selected columns in table order", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();

    render(
      <TableExportColumnsDialog
        open
        mode="csv"
        columns={[
          { id: "name", label: "Nome" },
          { id: "status", label: "Status" },
        ]}
        initialSelectedIds={["name", "status"]}
        onClose={() => undefined}
        onConfirm={onConfirm}
      />,
    );

    await user.click(screen.getByRole("checkbox", { name: "Status" }));
    await user.click(screen.getByRole("button", { name: "Baixar CSV" }));

    expect(onConfirm).toHaveBeenCalledWith(["name"]);
  });
});