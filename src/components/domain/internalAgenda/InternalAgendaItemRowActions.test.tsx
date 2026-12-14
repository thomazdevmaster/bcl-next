/** @vitest-environment jsdom */

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach } from "vitest";
import { describe, expect, it, vi } from "vitest";

import type { InternalAgendaItemSummary } from "@/domains/internalAgenda/types";

import { InternalAgendaItemRowActions } from "./InternalAgendaItemRowActions";

const baseRow: InternalAgendaItemSummary = {
  id: 1,
  title: "Ensaio",
  status: "draft",
  visibility: "internal",
  participantCount: 3,
  updatedAt: "2026-01-01T00:00:00.000Z",
};

const noop = vi.fn();

afterEach(() => {
  cleanup();
});

describe("InternalAgendaItemRowActions", () => {
  it("shows publish and delete only for drafts", () => {
    render(
      <InternalAgendaItemRowActions
        record={baseRow}
        canUpdate
        canDelete
        onView={noop}
        onEdit={noop}
        onDelete={noop}
        onCancel={noop}
        onPublish={noop}
        onInvite={noop}
      />,
    );
    expect(screen.getByLabelText(/Publicar Ensaio/i)).toBeTruthy();
    expect(screen.getByLabelText(/Remover Ensaio/i)).toBeTruthy();
    expect(screen.queryByLabelText(/Cancelar Ensaio/i)).toBeNull();
  });

  it("shows invite and cancel for published items", () => {
    render(
      <InternalAgendaItemRowActions
        record={{ ...baseRow, status: "published" }}
        canUpdate
        canDelete={false}
        onView={noop}
        onEdit={noop}
        onDelete={noop}
        onCancel={noop}
        onPublish={noop}
        onInvite={noop}
      />,
    );
    expect(screen.getByLabelText(/Enviar novo convite/i)).toBeTruthy();
    expect(screen.getByLabelText(/Cancelar Ensaio/i)).toBeTruthy();
    expect(screen.queryByLabelText(/Remover Ensaio/i)).toBeNull();
  });

  it("view action opens read-only mode", () => {
    render(
      <InternalAgendaItemRowActions
        record={{ ...baseRow, status: "published" }}
        canUpdate
        canDelete={false}
        onView={noop}
        onEdit={noop}
        onDelete={noop}
        onCancel={noop}
        onPublish={noop}
        onInvite={noop}
      />,
    );
    const view = screen.getByLabelText(/Visualizar Ensaio/i);
    expect(view.getAttribute("href")).toContain("modo=visualizar");
    expect(view.getAttribute("href")).toContain("secao=publicacao");
  });

  it("edit action for published opens participants section", () => {
    render(
      <InternalAgendaItemRowActions
        record={{ ...baseRow, status: "published" }}
        canUpdate
        canDelete={false}
        onView={noop}
        onEdit={noop}
        onDelete={noop}
        onCancel={noop}
        onPublish={noop}
        onInvite={noop}
      />,
    );
    const edit = screen.getByLabelText(/Editar Ensaio/i);
    expect(edit.getAttribute("href")).toContain("secao=participantes");
  });

  it("admin edit on published opens dados section", () => {
    render(
      <InternalAgendaItemRowActions
        record={{ ...baseRow, status: "published" }}
        canUpdate
        canDelete={false}
        allowStatusOverride
        onView={noop}
        onEdit={noop}
        onDelete={noop}
        onCancel={noop}
        onPublish={noop}
        onInvite={noop}
      />,
    );
    const edit = screen.getByLabelText(/Editar Ensaio/i);
    expect(edit.getAttribute("href")).toContain("secao=dados");
  });
});