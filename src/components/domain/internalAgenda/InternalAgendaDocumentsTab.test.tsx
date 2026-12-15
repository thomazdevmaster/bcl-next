/** @vitest-environment jsdom */

import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { InternalAgendaItemDetail } from "@/domains/internalAgenda/types";

import { InternalAgendaDocumentsTab } from "./InternalAgendaDocumentsTab";

vi.mock("@/domains/documents/api", () => ({
  listDocuments: vi.fn(async () => []),
  deleteDocument: vi.fn(),
}));

vi.mock("@/domains/internalAgenda/api", () => ({
  updateInternalAgendaItem: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
  }),
}));

const item: InternalAgendaItemDetail = {
  id: 4,
  title: "Evento",
  status: "published",
  visibility: "public",
  participantCount: 0,
  updatedAt: "2026-01-01T00:00:00.000Z",
  category: {
    id: 1,
    name: "Reunião",
    slug: "reuniao",
    icon: "groups",
    presenceRequired: false,
    usesDocuments: true,
  },
};

afterEach(() => cleanup());

describe("InternalAgendaDocumentsTab", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders footer without runtime error when documents load", async () => {
    render(
      <InternalAgendaDocumentsTab
        itemId={4}
        item={item}
        canUpdate
        canDelete={false}
        onBack={vi.fn()}
        onCancel={vi.fn()}
        onSaveDraftClose={vi.fn()}
        onAdvance={vi.fn()}
      />,
    );

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Avançar/i })).toBeTruthy();
    });
    expect(screen.getByRole("link", { name: /Anexar documento/i })).toBeTruthy();
    expect(
      screen.getByRole("checkbox", { name: /não enviar documentos/i }),
    ).toBeTruthy();
  });
});
