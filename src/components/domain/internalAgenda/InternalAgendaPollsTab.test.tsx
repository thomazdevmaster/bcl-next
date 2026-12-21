/** @vitest-environment jsdom */

import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { InternalAgendaItemDetail } from "@/domains/internalAgenda/types";

import { InternalAgendaPollsTab } from "./InternalAgendaPollsTab";

const listPollEvents = vi.fn();
const createInternalAgendaPollEvent = vi.fn();
const updateInternalAgendaItem = vi.fn();

vi.mock("@/domains/polls/eventApi", () => ({
  listPollEvents: (...args: unknown[]) => listPollEvents(...args),
}));

vi.mock("@/domains/internalAgenda/api", () => ({
  createInternalAgendaPollEvent: (...args: unknown[]) =>
    createInternalAgendaPollEvent(...args),
  updateInternalAgendaItem: (...args: unknown[]) =>
    updateInternalAgendaItem(...args),
}));

vi.mock("@/components/domain/polls/PollEventWorkspace", () => ({
  PollEventWorkspace: ({ eventId }: { eventId: number }) => (
    <div>Workspace #{eventId}</div>
  ),
}));

const item: InternalAgendaItemDetail = {
  id: 9,
  title: "Reunião",
  description: "Pauta da assembleia",
  status: "draft",
  visibility: "internal",
  participantCount: 0,
  pollEventsCount: 0,
  updatedAt: "2026-01-01T00:00:00.000Z",
  createdAt: "2026-01-01T00:00:00.000Z",
  category: {
    id: 1,
    name: "Reunião",
    slug: "reuniao",
    icon: "groups",
    presenceRequired: false,
    usesPolls: true,
  },
};

afterEach(() => cleanup());

describe("InternalAgendaPollsTab", () => {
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
    vi.clearAllMocks();
    listPollEvents.mockResolvedValue([]);
  });

  it("abre formulário de título e descrição ao criar enquete", async () => {
    const user = userEvent.setup();
    const onItemUpdated = vi.fn();
    listPollEvents
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        {
          id: 11,
          title: "Votação de diretoria",
          description: "Escolha dos nomes",
          status: "draft",
          recipientCount: 0,
          questionsCount: 0,
          updatedAt: "2026-01-01T00:00:00.000Z",
        },
      ]);
    createInternalAgendaPollEvent.mockResolvedValueOnce({
      ...item,
      pollEventsCount: 1,
      createdPollEventId: 11,
    });

    render(
      <InternalAgendaPollsTab
        itemId={9}
        item={item}
        canUpdate
        onBack={vi.fn()}
        onCancel={vi.fn()}
        onSaveDraftClose={vi.fn()}
        onAdvance={vi.fn()}
        onItemUpdated={onItemUpdated}
      />,
    );

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /Criar enquete para este item/i }),
      ).toBeTruthy();
    });

    await user.click(
      screen.getByRole("button", { name: /Criar enquete para este item/i }),
    );

    const dialog = await screen.findByRole("dialog");
    expect(
      within(dialog).getByRole("heading", { name: /Nova enquete/i }),
    ).toBeTruthy();
    const title = within(dialog).getByRole("textbox", { name: /^Título$/i });
    const description = within(dialog).getByRole("textbox", {
      name: /^Descrição$/i,
    });
    expect((title as HTMLInputElement).value).toBe("Reunião");
    expect((description as HTMLTextAreaElement).value).toBe("");

    await user.clear(title);
    await user.type(title, "Votação de diretoria");
    await user.type(description, "Escolha dos nomes");
    await user.click(
      within(dialog).getByRole("button", { name: /^Criar enquete$/i }),
    );

    await waitFor(() => {
      expect(createInternalAgendaPollEvent).toHaveBeenCalledWith(
        9,
        expect.objectContaining({
          title: "Votação de diretoria",
          description: "Escolha dos nomes",
          responseRequired: true,
        }),
      );
      expect(screen.getByText("Workspace #11")).toBeTruthy();
    });
  });
});
