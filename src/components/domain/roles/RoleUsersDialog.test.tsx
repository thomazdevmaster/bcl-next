// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { RoleAccount, RoleRecord } from "@/domains/roles/types";

import { RoleUsersDialog } from "./RoleUsersDialog";

const role: RoleRecord = {
  id: "role-1",
  code: "musico",
  name: "Músico",
  description: null,
  systemRole: true,
  locked: false,
  permissions: ["portal:read"],
  users: [{ id: "u1", name: "Ana Silva", email: "ana@banda.test" }],
};

const accounts: RoleAccount[] = [
  { id: "u1", username: "ana", name: "Ana Silva", email: "ana@banda.test" },
  { id: "u2", username: "bruno", name: "Bruno Costa", email: "bruno@banda.test" },
];

describe("RoleUsersDialog", () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal ??= function showModal(
      this: HTMLDialogElement,
    ) {
      this.setAttribute("open", "");
    };
    HTMLDialogElement.prototype.close ??= function close(
      this: HTMLDialogElement,
    ) {
      this.removeAttribute("open");
    };
    window.matchMedia = () =>
      ({
        matches: false,
        media: "",
        onchange: null,
        addListener: () => undefined,
        removeListener: () => undefined,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        dispatchEvent: () => false,
      }) as MediaQueryList;
  });

  afterEach(() => {
    cleanup();
    document.body.style.overflow = "";
    document.documentElement.style.overflow = "";
  });

  it("addsAndRemovesUsersFromRole", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    const onRemove = vi.fn();

    render(
      <RoleUsersDialog
        open
        role={role}
        accounts={accounts}
        onClose={() => undefined}
        onAdd={onAdd}
        onRemove={onRemove}
      />,
    );

    expect(
      await screen.findByRole("heading", { name: /Usuários · Músico/i }),
    ).toBeTruthy();

    await user.click(
      screen.getByRole("checkbox", {
        name: /Bruno Costa \(@bruno · bruno@banda\.test\)/,
      }),
    );
    expect(onAdd).toHaveBeenCalledWith(accounts[1]);

    await user.click(
      screen.getByRole("checkbox", {
        name: /Ana Silva \(@ana · ana@banda\.test\)/,
      }),
    );
    await user.click(screen.getByRole("button", { name: "Remover" }));
    await waitFor(() =>
      expect(onRemove).toHaveBeenCalledWith(role.users[0]),
    );
  });
});
