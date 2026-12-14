// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { InternalAgendaCategory } from "@/domains/internalAgenda/types";

import { InternalAgendaCategoriesPanel } from "./InternalAgendaCategoriesPanel";

const session = vi.hoisted(() => ({
  roles: ["admin"] as string[],
  permissions: null as string[] | null,
}));

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ roles: session.roles, permissions: session.permissions }),
}));

vi.mock("@/domains/internalAgenda/api", () => ({
  listInternalAgendaCategories: vi.fn(),
  saveInternalAgendaCategory: vi.fn(),
  deleteInternalAgendaCategory: vi.fn(),
}));

import {
  listInternalAgendaCategories,
  saveInternalAgendaCategory,
} from "@/domains/internalAgenda/api";

const category: InternalAgendaCategory = {
  id: 5,
  name: "Apresentação/concerto",
  slug: "apresentacao-concerto",
  icon: "event",
  active: true,
  presenceRequired: false,
  usesDocuments: false,
  usesPolls: false,
  usesRepertoire: true,
  usesThemeAudio: true,
  publicByDefault: true,
  isSystem: true,
  createdAt: "2020-01-01T00:00:00.000Z",
  updatedAt: "2020-01-01T00:00:00.000Z",
};

describe("InternalAgendaCategoriesPanel", () => {
  beforeEach(() => {
    session.roles = ["admin"];
    session.permissions = null;
    vi.mocked(listInternalAgendaCategories).mockReset();
    vi.mocked(saveInternalAgendaCategory).mockReset();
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

  it("abre cadastro em diálogo e salva nova categoria", async () => {
    session.permissions = ["internal_agenda:update"];
    vi.mocked(listInternalAgendaCategories)
      .mockResolvedValueOnce([category])
      .mockResolvedValueOnce([
        category,
        {
          ...category,
          id: 11,
          name: "Oficina",
          slug: "oficina",
          isSystem: false,
        },
      ]);
    vi.mocked(saveInternalAgendaCategory).mockResolvedValueOnce({
      ...category,
      id: 11,
      name: "Oficina",
      slug: "oficina",
      isSystem: false,
    });
    const user = userEvent.setup();
    render(<InternalAgendaCategoriesPanel />);

    expect(await screen.findByText(category.name)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /nova categoria/i }));

    const dialog = await screen.findByRole("dialog");
    expect(
      within(dialog).getByRole("heading", { name: /nova categoria/i }),
    ).toBeTruthy();
    expect(screen.getByText(category.name)).toBeTruthy();

    await user.clear(within(dialog).getByRole("textbox", { name: /^nome$/i }));
    await user.type(
      within(dialog).getByRole("textbox", { name: /^nome$/i }),
      "Oficina",
    );
    await user.click(
      within(dialog).getByRole("combobox", { name: /ícone material/i }),
    );
    await user.click(await screen.findByRole("option", { name: /^música$/i }));
    await user.click(
      within(dialog).getByRole("button", { name: /salvar categoria/i }),
    );

    await waitFor(() =>
      expect(saveInternalAgendaCategory).toHaveBeenCalledWith(
        expect.objectContaining({ name: "Oficina", icon: "music_note" }),
        null,
      ),
    );
    expect(await screen.findByText("Oficina")).toBeTruthy();
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).toBeNull(),
    );
  });

  it("abre edição em diálogo sem esconder a lista", async () => {
    session.permissions = ["internal_agenda:update"];
    vi.mocked(listInternalAgendaCategories).mockResolvedValue([category]);
    const user = userEvent.setup();
    render(<InternalAgendaCategoriesPanel />);

    expect(await screen.findByText(category.name)).toBeTruthy();
    await user.click(
      screen.getByRole("button", { name: `Editar ${category.name}` }),
    );

    const dialog = await screen.findByRole("dialog");
    expect(
      within(dialog).getByRole("heading", { name: /editar categoria/i }),
    ).toBeTruthy();
    expect(
      (
        within(dialog).getByRole("textbox", {
          name: /^nome$/i,
        }) as HTMLInputElement
      ).value,
    ).toBe(category.name);
    expect(screen.getByText(category.name)).toBeTruthy();
  });

  it("esconde ações de gestão para quem só lê", async () => {
    session.roles = ["aluno"];
    vi.mocked(listInternalAgendaCategories).mockResolvedValueOnce([category]);
    render(<InternalAgendaCategoriesPanel />);

    expect(await screen.findByText(category.name)).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: /nova categoria/i }),
    ).toBeNull();
    expect(screen.queryByRole("button", { name: /editar/i })).toBeNull();
  });
});
