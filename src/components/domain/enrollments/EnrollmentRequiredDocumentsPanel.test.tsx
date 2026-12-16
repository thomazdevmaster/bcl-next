// @vitest-environment jsdom
import {
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { EnrollmentRequiredDocument } from "@/domains/enrollments/types";

import { EnrollmentRequiredDocumentsPanel } from "./EnrollmentRequiredDocumentsPanel";

const session = vi.hoisted(() => ({
  roles: ["secretario"] as string[],
  permissions: [
    "enrollment_documents:read",
    "enrollment_documents:create",
    "enrollment_documents:update",
    "enrollment_documents:delete",
  ] as string[] | null,
}));

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ roles: session.roles, permissions: session.permissions }),
}));

const mockList = vi.fn();
const mockCreate = vi.fn();
const mockUpdate = vi.fn();
const mockDelete = vi.fn();
const mockTemplates = vi.fn();

vi.mock("@/domains/enrollments/api", () => ({
  listEnrollmentRequiredDocuments: () => mockList(),
  createEnrollmentRequiredDocument: (...args: unknown[]) => mockCreate(...args),
  updateEnrollmentRequiredDocument: (...args: unknown[]) => mockUpdate(...args),
  deleteEnrollmentRequiredDocument: (...args: unknown[]) => mockDelete(...args),
}));

vi.mock("@/domains/documents/templateApi", () => ({
  listDocumentTemplates: (...args: unknown[]) => mockTemplates(...args),
}));

const documentRow: EnrollmentRequiredDocument = {
  id: 3,
  code: "ficha_inscricao",
  name: "Ficha de Inscrição",
  description: null,
  templateId: 8,
  templateName: "JUR-FICHA",
  required: true,
  signatureRequired: true,
  minorOnly: false,
  active: true,
  sortOrder: 10,
};

describe("EnrollmentRequiredDocumentsPanel", () => {
  beforeEach(() => {
    session.roles = ["secretario"];
    session.permissions = [
      "enrollment_documents:read",
      "enrollment_documents:create",
      "enrollment_documents:update",
      "enrollment_documents:delete",
    ];
    mockList.mockReset();
    mockCreate.mockReset();
    mockUpdate.mockReset();
    mockDelete.mockReset();
    mockTemplates.mockReset();
    mockList.mockResolvedValue([documentRow]);
    mockTemplates.mockResolvedValue([]);
    mockDelete.mockResolvedValue(undefined);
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
    cleanup();
    document.body.style.overflow = "";
    document.documentElement.style.overflow = "";
  });

  it("showsDeleteWhenCatalogDeleteIsGranted", async () => {
    render(<EnrollmentRequiredDocumentsPanel />);
    expect(await screen.findByRole("button", { name: "Excluir" })).toBeTruthy();
  });

  it("hidesDeleteWithoutEnrollmentDocumentsDelete", async () => {
    session.roles = ["maestro"];
    session.permissions = [
      "enrollment_documents:read",
      "enrollment_documents:update",
    ];
    render(<EnrollmentRequiredDocumentsPanel />);
    expect(await screen.findByText("Ficha de Inscrição")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Excluir" })).toBeNull();
  });

  it("confirmsAndDeletesUnusedRequiredDocument", async () => {
    const user = userEvent.setup();
    render(<EnrollmentRequiredDocumentsPanel />);
    await user.click(await screen.findByRole("button", { name: "Excluir" }));
    const dialog = await screen.findByRole("dialog", {
      name: "Excluir documento",
    });
    await user.click(within(dialog).getByRole("button", { name: "Excluir" }));
    await waitFor(() => {
      expect(mockDelete).toHaveBeenCalledWith(3);
    });
  });
});
