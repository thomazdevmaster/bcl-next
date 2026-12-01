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

  it("togglesPermissionChecksInScreensAndEntitiesTables", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    expect(screen.getByRole("heading", { name: "Telas" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Entidades" })).toBeTruthy();

    await user.click(screen.getByRole("checkbox", { name: "Portal: Ver" }));
    expect(screen.getByTestId("permissions").textContent).toBe("portal:read");

    await user.click(screen.getByRole("checkbox", { name: "Usuários: Criar" }));
    expect(screen.getByTestId("permissions").textContent?.split(",").sort()).toEqual(
      ["portal:read", "users:create"].sort(),
    );

    await user.click(screen.getByRole("checkbox", { name: "Portal: Ver" }));
    expect(screen.getByTestId("permissions").textContent).toBe("users:create");
  });

  it("disablesChecksWhenRoleIsLocked", async () => {
    const user = userEvent.setup();
    render(<Harness locked initial={["portal:read"]} />);

    const checkbox = screen.getByRole("checkbox", {
      name: "Portal: Ver",
    }) as HTMLInputElement;
    expect(checkbox.disabled).toBe(true);
    await user.click(checkbox);
    expect(screen.getByTestId("permissions").textContent).toBe("portal:read");
  });
});
