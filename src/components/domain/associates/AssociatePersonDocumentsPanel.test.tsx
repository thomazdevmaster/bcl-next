// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { AssociatePersonDocumentsPanel } from "./AssociatePersonDocumentsPanel";

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({
    roles: ["admin"],
    permissions: {},
  }),
}));

vi.mock("@/components/domain/documents/DocumentViewerDialog", () => ({
  DocumentViewerDialog: () => null,
}));

vi.mock("@/domains/associates/personDocumentsApi", () => ({
  listAssociatePersonDocuments: vi.fn().mockResolvedValue([
    {
      id: 1,
      title: "Termo de matrícula",
      categoryName: "Documentos pessoais",
      status: "draft",
      source: "generated",
      hasFile: true,
      categoryId: 9,
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-01-02T00:00:00Z",
      linkedToEnrollment: true,
      personalCategory: true,
    },
  ]),
  uploadAssociatePersonDocument: vi.fn(),
}));

describe("AssociatePersonDocumentsPanel", () => {
  it("lista documentos vinculados com badge de matrícula", async () => {
    render(
      <AssociatePersonDocumentsPanel associateId={42} associateLabel="Maria" />,
    );
    expect(
      await screen.findByText("Termo de matrícula"),
    ).toBeTruthy();
    expect(screen.getByText("Matrícula")).toBeTruthy();
  });
});