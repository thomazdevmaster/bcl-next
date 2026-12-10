/** @vitest-environment jsdom */

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import * as api from "@/domains/internalAgenda/api";

import { InternalAgendaParticipantCountCell } from "./InternalAgendaParticipantCountCell";

vi.mock("@/domains/internalAgenda/api", () => ({
  listInternalAgendaParticipantStatuses: vi.fn(),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("InternalAgendaParticipantCountCell", () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal ??= function showModal(
      this: HTMLDialogElement,
    ) {
      this.open = true;
    };
    HTMLDialogElement.prototype.close ??= function close(this: HTMLDialogElement) {
      this.open = false;
    };
    vi.mocked(api.listInternalAgendaParticipantStatuses).mockResolvedValue({
      itemId: 1,
      presenceRequired: false,
      recipients: [
        {
          userId: 2,
          displayName: "Maria Silva",
          attendanceStatus: "pending",
        },
        { userId: 3, displayName: "João Souza", attendanceStatus: "confirmed" },
      ],
    });
  });

  it("renders plain zero without button", () => {
    render(
      <InternalAgendaParticipantCountCell itemId={1} itemTitle="Ensaio" count={0} />,
    );
    expect(screen.getByText("0")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("loads and lists participants when count is clicked", async () => {
    render(
      <InternalAgendaParticipantCountCell itemId={1} itemTitle="Ensaio" count={2} />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Ver nomes/i }));
    await waitFor(() => {
      expect(screen.getByText("Maria Silva")).toBeTruthy();
      expect(screen.getByText("João Souza")).toBeTruthy();
    });
    expect(api.listInternalAgendaParticipantStatuses).toHaveBeenCalledWith(1);
  });
});