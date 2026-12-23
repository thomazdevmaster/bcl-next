// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AssociateRegistrationWizard } from "./AssociateRegistrationWizard";

const mockPush = vi.fn();
const mockReplace = vi.fn();
const mockBack = vi.fn();
const mockApiFetch = vi.fn();
const mockCreateDraft = vi.fn();
const mockGetDraft = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace, back: mockBack }),
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ roles: ["secretario"], permissions: [] }),
}));

vi.mock("@/lib/api", () => ({
  apiFetch: (...args: unknown[]) => mockApiFetch(...args),
}));

vi.mock("@/domains/associates/api", () => ({
  listAssociateCategories: () =>
    Promise.resolve([
      {
        id: 9,
        name: "Em admissão",
        slug: "em-admissao",
        active: true,
      },
    ]),
}));

vi.mock("@/domains/associates/registrationApi", () => ({
  createAssociateRegistrationDraft: (...args: unknown[]) => mockCreateDraft(...args),
  getAssociateRegistrationDraft: (...args: unknown[]) => mockGetDraft(...args),
  updateAssociateRegistrationDraft: vi.fn(),
  submitAssociateRegistration: vi.fn(),
  commitAssociateRegistrationPersonal: vi.fn(),
  commitAssociateRegistrationProfiles: vi.fn(),
  previewAssociateRegistrationDocument: vi.fn(),
}));

describe("AssociateRegistrationWizard", () => {
  afterEach(() => cleanup());

  beforeEach(() => {
    mockPush.mockReset();
    mockReplace.mockReset();
    mockBack.mockReset();
    mockCreateDraft.mockReset();
    mockGetDraft.mockReset();
    mockApiFetch.mockImplementation((path: string) => {
      if (path === "/people") return Promise.resolve([]);
      if (path === "/instruments") return Promise.resolve([]);
      return Promise.resolve([]);
    });
  });

  it("shows personal step and association hint", async () => {
    render(<AssociateRegistrationWizard />);
    expect(await screen.findByRole("heading", { name: /Novo associado/i })).toBeTruthy();
    expect(screen.getAllByText(/Em admissão/i).length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: /^Avançar$/i })).toBeTruthy();
  });

  it("restoresDraftAfterNavigationToRascunhoUrl", async () => {
    mockGetDraft.mockResolvedValue({
      id: 9,
      enrollmentNumber: "2026-0042",
      currentStep: "guardian",
      payload: {
        fullName: "Ana Costa",
        birthDate: "2015-05-10",
        phone: "(35) 99999-1111",
        categoryId: "9",
        deferEnrollment: true,
        guardianId: "",
        guardianRelationship: "",
        guardian: { fullName: "", birthDate: "", phone: "", email: "" },
        selectedDocumentIds: [],
      },
    });

    render(<AssociateRegistrationWizard draftId={9} />);

    await waitFor(() => {
      expect(mockGetDraft).toHaveBeenCalledWith(9);
    });
    expect(
      await screen.findByRole("heading", { name: /Perfis e acesso/i }),
    ).toBeTruthy();
  });
});