// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { AssociateCategory } from "@/domains/associates/types";

import { AssociateCategoriesPanel } from "./AssociateCategoriesPanel";

const session = vi.hoisted(() => ({
  roles: ["maestro"] as string[],
  permissions: null as string[] | null,
}));

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ roles: session.roles, permissions: session.permissions }),
}));

vi.mock("@/domains/associates/api", () => ({
  listAssociateCategories: vi.fn(),
  saveAssociateCategory: vi.fn(),
  deleteAssociateCategory: vi.fn(),
}));

import {
  listAssociateCategories,
  saveAssociateCategory,
} from "@/domains/associates/api";

const category: AssociateCategory = {
  id: 1,
  name: "Efetivo",
  slug: "efetivo",
  active: true,
  createdAt: "2020-01-01T00:00:00.000Z",
  updatedAt: "2020-01-01T00:00:00.000Z",
};

describe("AssociateCategoriesPanel", () => {
  beforeEach(() => {
    session.roles = ["maestro"];
    session.permissions = null;
    vi.mocked(listAssociateCategories).mockReset();
    vi.mocked(saveAssociateCategory).mockReset();
  });

  afterEach(cleanup);

  it("listsCategoriesAndCreatesNewOne", async () => {
    session.permissions = ["associates:update"];
    vi.mocked(listAssociateCategories).mockResolvedValueOnce([category]);
    const created: AssociateCategory = {
      ...category,
      id: 2,
      name: "Benemérito",
      slug: "benemerito",
    };
    vi.mocked(saveAssociateCategory).mockResolvedValueOnce(created);
    const user = userEvent.setup();
    render(<AssociateCategoriesPanel />);

    expect(await screen.findByText(category.name)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /nova categoria/i }));
    await user.type(screen.getByRole("textbox", { name: /^nome$/i }), "Benemérito");
    await user.click(screen.getByRole("button", { name: /salvar categoria/i }));

    await waitFor(() =>
      expect(saveAssociateCategory).toHaveBeenCalledWith(
        expect.objectContaining({ name: "Benemérito" }),
        null,
      ),
    );
    expect(await screen.findByText(created.name)).toBeTruthy();
  });

  it("hidesManagementActionsForReaders", async () => {
    session.roles = ["aluno"];
    vi.mocked(listAssociateCategories).mockResolvedValueOnce([category]);
    render(<AssociateCategoriesPanel />);

    expect(await screen.findByText(category.name)).toBeTruthy();
    expect(screen.queryByRole("button", { name: /nova categoria/i })).toBeNull();
    expect(screen.queryByRole("button", { name: /editar/i })).toBeNull();
  });
});