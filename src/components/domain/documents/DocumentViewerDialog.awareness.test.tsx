/** @vitest-environment jsdom */

import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { DocumentRecord } from "@/domains/documents/types";

import { DocumentViewerDialog } from "./DocumentViewerDialog";

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({
    roles: ["aluno"],
    permissions: null,
  }),
}));

vi.mock("@/domains/documents/api", () => ({
  getDocument: vi.fn(),
  confirmDocumentAwareness: vi.fn(),
  declineDocumentAwareness: vi.fn(),
  confirmDocumentAttendance: vi.fn(),
}));

vi.mock("@/domains/documents/documentFile", () => ({
  fetchDocumentFile: vi.fn(),
  downloadBlob: vi.fn(),
}));

vi.mock("./DocumentVersionHistoryPanel", () => ({
  DocumentVersionHistoryPanel: () => <div>Histórico de versões</div>,
}));

const baseRecord = {
  id: 1,
  title: "Termo",
  categoryId: 1,
  categoryName: "Jurídico",
  status: "awaiting_awareness",
  hasFile: false,
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
  requiresAwareness: true,
  pendingAwareness: true,
} satisfies DocumentRecord;

describe("DocumentViewerDialog ciência", () => {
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

  afterEach(() => {
    vi.useRealTimers();
  });

  it("reordena ciência antes do histórico e libera após o timer", async () => {
    vi.useFakeTimers();
    render(
      <DocumentViewerDialog record={baseRecord} onClose={() => undefined} />,
    );

    expect(screen.getByText("Suas confirmações")).toBeTruthy();
    expect(screen.getByText(/Histórico de versões/)).toBeTruthy();

    const awarenessHeading = screen.getByRole("heading", {
      name: "Suas confirmações",
    });
    const history = screen.getByText("Histórico de versões");
    expect(
      awarenessHeading.compareDocumentPosition(history) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    expect(screen.getByText(/aparecem em/)).toBeTruthy();

    await act(async () => {
      vi.advanceTimersByTime(15_000);
    });

    expect(screen.getByLabelText(/Declaro que recebi/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Não concordo" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Enviar" }).hasAttribute("disabled")).toBe(
      true,
    );
  });
});