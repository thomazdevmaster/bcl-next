// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AssociateRegistrationWizard } from "./AssociateRegistrationWizard";

const mockPush = vi.fn();
const mockReplace = vi.fn();
const mockApiFetch = vi.fn();
const mockCreateDraft = vi.fn();
const mockListRequired = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ roles: ["secretario"], permissions: [] }),
}));

vi.mock("@/lib/api", () => ({
  apiFetch: (...args: unknown[]) => mockApiFetch(...args),
}));

vi.mock("@/domains/enrollments/api", () => ({
  listEnrollmentRequiredDocuments: () => mockListRequired(),
}));

vi.mock("@/domains/associates/api", () => ({
  listAssociateCategories: () =>
    Promise.resolve([{ id: 1, name: "Militantes", slug: "militantes", active: true }]),
}));

vi.mock("@/domains/associates/registrationApi", () => ({
  createAssociateRegistrationDraft: (...args: unknown[]) => mockCreateDraft(...args),
  updateAssociateRegistrationDraft: vi.fn(),
  submitAssociateRegistration: vi.fn(),
  previewAssociateRegistrationDocument: vi.fn(),
}));

describe("AssociateRegistrationWizard", () => {
  afterEach(() => cleanup());

  beforeEach(() => {
    mockPush.mockReset();
    mockReplace.mockReset();
    mockCreateDraft.mockReset();
    mockListRequired.mockResolvedValue([]);
    mockApiFetch.mockImplementation((path: string) => {
      if (path === "/people") return Promise.resolve([]);
      if (path === "/instruments") return Promise.resolve([]);
      return Promise.resolve([]);
    });
  });

  it("showsAssociationFieldsOnPersonalStep", async () => {
    render(<AssociateRegistrationWizard />);
    expect(await screen.findByRole("heading", { name: /Novo associado/i })).toBeTruthy();
    expect(screen.getByRole("combobox", { name: /Categoria/i })).toBeTruthy();
    expect(screen.getByRole("checkbox", { name: /Fazer matrícula depois/i })).toBeTruthy();
  });
});