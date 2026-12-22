// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({
    isHydrated: true,
    isLoggedIn: true,
    roles: ["aluno"],
    permissions: null,
  }),
}));

const listMyPendencies = vi.fn();
vi.mock("@/domains/pendencies/api", () => ({
  listMyPendencies: (...args: unknown[]) => listMyPendencies(...args),
}));

vi.mock("@/components/domain/documents/OpenDocumentViewer", () => ({
  OpenDocumentViewer: () => null,
}));

vi.mock("@/components/MusicLoader", () => ({
  MusicLoader: ({ label }: { label: string }) => <div>{label}</div>,
}));

import MinhasPendenciasPage from "./page";

describe("MinhasPendenciasPage", () => {
  beforeEach(() => {
    listMyPendencies.mockReset();
  });

  afterEach(cleanup);

  it("lista documentos e enquetes pendentes com rótulos distintos", async () => {
    listMyPendencies.mockResolvedValue({
      count: 2,
      items: [
        {
          kind: "document_awareness",
          documentId: 9,
          title: "Ata da reunião",
          targetUrl: "/documentos/9",
        },
        {
          kind: "poll_vote",
          pollId: 13,
          title: "Escolha do repertório",
          targetUrl: "/enquetes/13",
        },
      ],
    });

    render(<MinhasPendenciasPage />);

    await waitFor(() => {
      expect(screen.getByText("Ata da reunião")).toBeTruthy();
    });
    expect(screen.getByText("Ciência de documento")).toBeTruthy();
    expect(screen.getByText("Escolha do repertório")).toBeTruthy();
    expect(screen.getByText("Voto em enquete")).toBeTruthy();
    const pollLink = screen.getByRole("link", {
      name: /Escolha do repertório/i,
    });
    expect(pollLink.getAttribute("href")).toBe("/enquetes/13");
    expect(
      screen.getByText(
        /Cadastro, documentos, enquetes e solicitações LGPD que aguardam sua ação/,
      ),
    ).toBeTruthy();
  });
});
