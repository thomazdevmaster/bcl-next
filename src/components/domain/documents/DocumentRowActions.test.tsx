/** @vitest-environment jsdom */

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { DocumentRecord } from "@/domains/documents/types";

import { DocumentRowActions } from "./DocumentRowActions";

vi.mock("@/domains/documents/documentFile", () => ({
  fetchDocumentFile: vi.fn(),
  downloadBlob: vi.fn(),
}));

const publishedWithAwareness: DocumentRecord = {
  id: 7,
  title: "Edital",
  categoryId: 1,
  status: "awaiting_awareness",
  source: "upload",
  hasFile: true,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  requiresAwareness: true,
};

afterEach(() => cleanup());

describe("DocumentRowActions", () => {
  it("copia o link de ciência com tooltip orientando o envio", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    const onError = vi.fn();

    render(
      <DocumentRowActions
        record={publishedWithAwareness}
        canUpdate={false}
        canDelete={false}
        onView={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onPublish={vi.fn()}
        onNotify={vi.fn()}
        onError={onError}
      />,
    );

    const copy = screen.getByRole("button", {
      name: /Copiar link de Edital/i,
    });
    expect(copy.getAttribute("title")).toBe(
      "Copie o link para enviar ao destinatário",
    );

    fireEvent.click(copy);
    await Promise.resolve();
    expect(writeText).toHaveBeenCalledWith(
      expect.stringMatching(/\/documentos\/7$/),
    );
    expect(onError).not.toHaveBeenCalled();
  });

  it("mostra copiar link em publicado sem ciência nem presença", () => {
    render(
      <DocumentRowActions
        record={{
          ...publishedWithAwareness,
          status: "published",
          requiresAwareness: false,
          requiresAttendance: false,
        }}
        canUpdate={false}
        canDelete={false}
        onView={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onPublish={vi.fn()}
        onNotify={vi.fn()}
        onError={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("button", { name: /Copiar link de Edital/i }),
    ).toBeTruthy();
  });

  it("não mostra copiar link em rascunho", () => {
    render(
      <DocumentRowActions
        record={{
          ...publishedWithAwareness,
          status: "draft",
          requiresAwareness: false,
        }}
        canUpdate
        canDelete={false}
        onView={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onPublish={vi.fn()}
        onNotify={vi.fn()}
        onError={vi.fn()}
      />,
    );

    expect(
      screen.queryByRole("button", { name: /Copiar link de/i }),
    ).toBeNull();
  });

  it("admin pode editar documento fora de rascunho", () => {
    render(
      <DocumentRowActions
        record={publishedWithAwareness}
        canUpdate
        canDelete={false}
        allowStatusOverride
        onView={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onPublish={vi.fn()}
        onNotify={vi.fn()}
        onError={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("button", { name: /Editar Edital/i }),
    ).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: /Publicar Edital/i }),
    ).toBeNull();
  });
});