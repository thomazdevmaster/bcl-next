// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";

import { buildRolesCatalog } from "@/core/auth/rolesCatalog";

import { RolePermissionsMatrix } from "./RolePermissionsMatrix";

function Harness({
  locked = false,
  initial = [] as string[],
}: {
  locked?: boolean;
  initial?: string[];
}) {
  const [permissions, setPermissions] = useState(initial);
  return (
    <>
      <RolePermissionsMatrix
        catalog={buildRolesCatalog()}
        permissions={permissions}
        locked={locked}
        onChange={setPermissions}
      />
      <output data-testid="permissions">{permissions.join(",")}</output>
    </>
  );
}

describe("RolePermissionsMatrix", () => {
  afterEach(cleanup);

  it("togglesAccessAndActionsAcrossWorkspaceGroups", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    expect(screen.getByRole("tab", { name: /Secretaria/i })).toBeTruthy();
    expect(screen.getByRole("tab", { name: /Minha área/i })).toBeTruthy();
    expect(screen.getByRole("tab", { name: /Gestão/i })).toBeTruthy();
    expect(
      screen.getByRole("switch", { name: "Documentos matrícula: Acessar tela" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("checkbox", { name: "Documentos matrícula: Excluir" }),
    ).toBeTruthy();

    await user.click(screen.getByRole("tab", { name: /Gestão/i }));

    const portalAccess = screen.getByRole("switch", {
      name: "Portal: Acessar tela",
    });
    await user.click(portalAccess);
    expect(screen.getByTestId("permissions").textContent).toBe("portal:read");

    const usersAccess = screen.getByRole("switch", {
      name: "Usuários: Acessar tela",
    });
    await user.click(usersAccess);
    await user.click(screen.getByRole("checkbox", { name: "Usuários: Criar" }));

    expect(
      screen.getByTestId("permissions").textContent?.split(",").sort(),
    ).toEqual(["portal:read", "users:create", "users:read"].sort());

    await user.click(portalAccess);
    expect(
      screen.getByTestId("permissions").textContent?.split(",").sort(),
    ).toEqual(["users:create", "users:read"].sort());
  });

  it("disablesChecksWhenRoleIsLocked", async () => {
    const user = userEvent.setup();
    render(<Harness locked initial={["portal:read"]} />);

    await user.click(screen.getByRole("tab", { name: /Gestão/i }));

    const accessSwitch = screen.getByRole("switch", {
      name: "Portal: Acessar tela",
    }) as HTMLButtonElement;
    expect(accessSwitch.disabled).toBe(true);
    await user.click(accessSwitch);
    expect(screen.getByTestId("permissions").textContent).toBe("portal:read");
  });

  it("locksActionsUntilScreenAccessIsEnabled", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getByRole("tab", { name: /Gestão/i }));

    const create = screen.getByRole("checkbox", {
      name: "Usuários: Criar",
    }) as HTMLInputElement;
    expect(create.disabled).toBe(true);
    await user.click(create);
    expect(screen.getByTestId("permissions").textContent).toBe("");

    await user.click(
      screen.getByRole("switch", { name: "Usuários: Acessar tela" }),
    );
    expect(screen.getByTestId("permissions").textContent).toBe("users:read");
    expect(create.disabled).toBe(false);
  });
});
