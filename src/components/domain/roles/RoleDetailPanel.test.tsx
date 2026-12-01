// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { buildRolesCatalog } from "@/core/auth/rolesCatalog";
import type { RoleRecord } from "@/domains/roles/types";

import { RoleDetailPanel } from "./RoleDetailPanel";

const selected: RoleRecord = {
  id: "role-2",
  code: "secretario",
  name: "Secretário",
  description: "Gestão administrativa",
  systemRole: true,
  locked: false,
  permissions: ["portal:read"],
  users: [{ id: "u1", name: "Ana", email: "ana@banda.test" }],
};

const lockedAdmin: RoleRecord = {
  id: "role-admin",
  code: "admin",
  name: "Administrador",
  description: null,
  systemRole: true,
  locked: true,
  permissions: ["portal:read", "users:create"],
  users: [],
};

describe("RoleDetailPanel", () => {
  afterEach(cleanup);

  it("submitsUpdatedPermissionsPayload", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(
      <RoleDetailPanel
        catalog={buildRolesCatalog()}
        selectedId={selected.id}
        selected={selected}
        saving={false}
        error={null}
        onSubmit={onSubmit}
        onDelete={() => undefined}
        onOpenUsers={() => undefined}
      />,
    );

    expect(await screen.findByDisplayValue("Secretário")).toBeTruthy();
    await user.click(screen.getByRole("checkbox", { name: "Usuários: Criar" }));
    await user.click(screen.getByRole("button", { name: "Salvar papel" }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalled());
    expect(onSubmit.mock.calls[0][0]).toEqual({
      code: "secretario",
      name: "Secretário",
      description: "Gestão administrativa",
      permissions: ["portal:read", "users:create"],
    });
  });

  it("opensUsersViaButtonAndKeepsLockedPermissionsReadOnly", async () => {
    const user = userEvent.setup();
    const onOpenUsers = vi.fn();
    render(
      <RoleDetailPanel
        catalog={buildRolesCatalog()}
        selectedId={lockedAdmin.id}
        selected={lockedAdmin}
        saving={false}
        error={null}
        onSubmit={vi.fn()}
        onDelete={() => undefined}
        onOpenUsers={onOpenUsers}
      />,
    );

    expect(await screen.findByDisplayValue("Administrador")).toBeTruthy();
    expect(
      (screen.getByRole("checkbox", { name: "Portal: Ver" }) as HTMLInputElement)
        .disabled,
    ).toBe(true);
    await user.click(screen.getByRole("button", { name: /Usuários \(0\)/ }));
    expect(onOpenUsers).toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: "Excluir papel" })).toBeNull();
  });
});
