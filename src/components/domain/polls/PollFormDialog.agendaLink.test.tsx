/** @vitest-environment jsdom */

import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const createPoll = vi.fn();
const updatePoll = vi.fn();
const addPollEventQuestion = vi.fn();
const createInternalAgendaPollEvent = vi.fn();
const listInternalAgendaItems = vi.fn();

vi.mock("@/domains/polls/api", () => ({
  createPoll: (...args: unknown[]) => createPoll(...args),
  updatePoll: (...args: unknown[]) => updatePoll(...args),
}));

vi.mock("@/domains/polls/eventApi", () => ({
  addPollEventQuestion: (...args: unknown[]) => addPollEventQuestion(...args),
}));

vi.mock("@/domains/internalAgenda/api", () => ({
  createInternalAgendaPollEvent: (...args: unknown[]) =>
    createInternalAgendaPollEvent(...args),
  listInternalAgendaItems: (...args: unknown[]) =>
    listInternalAgendaItems(...args),
}));

import { PollFormDialog } from "./PollFormDialog";

describe("PollFormDialog agenda link", () => {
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
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
    vi.clearAllMocks();
    listInternalAgendaItems.mockResolvedValue([
      {
        id: 7,
        title: "Ensaio geral",
        status: "draft",
        visibility: "internal",
        participantCount: 0,
      },
    ]);
    createInternalAgendaPollEvent.mockResolvedValue({
      id: 7,
      createdPollEventId: 55,
    });
    addPollEventQuestion.mockResolvedValue({ id: 1 });
    createPoll.mockResolvedValue({ id: 1 });
    updatePoll.mockResolvedValue({ id: 2 });
  });

  afterEach(() => {
    cleanup();
  });

  it("cria pergunta no evento da agenda ao vincular enquete nova", async () => {
    const user = userEvent.setup();
    const onSaved = vi.fn();
    render(
      <PollFormDialog
        open
        editing={null}
        onClose={() => undefined}
        onSaved={onSaved}
      />,
    );

    await waitFor(() => {
      expect(listInternalAgendaItems).toHaveBeenCalled();
    });

    await user.click(
      screen.getByRole("combobox", { name: /evento da agenda/i }),
    );
    await user.click(await screen.findByRole("option", { name: /ensaio geral/i }));

    await user.click(screen.getByRole("button", { name: /continuar/i }));
    await user.type(
      screen.getByLabelText(/texto da pergunta/i),
      "Quem confirma presença?",
    );
    await user.click(screen.getByRole("button", { name: /continuar/i }));
    await user.type(screen.getByLabelText(/alternativa a/i), "Sim");
    await user.type(screen.getByLabelText(/alternativa b/i), "Não");
    await user.click(screen.getByRole("button", { name: /criar enquete/i }));

    await waitFor(() => {
      expect(createInternalAgendaPollEvent).toHaveBeenCalledWith(7, {
        title: "Quem confirma presença?",
      });
      expect(addPollEventQuestion).toHaveBeenCalled();
      expect(createPoll).not.toHaveBeenCalled();
      expect(onSaved).toHaveBeenCalled();
    });
  });
});
