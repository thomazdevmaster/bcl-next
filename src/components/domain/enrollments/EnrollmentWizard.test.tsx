// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { EnrollmentWizard } from "./EnrollmentWizard";

const mockPush = vi.fn();
const mockReplace = vi.fn();
const mockListRequired = vi.fn();
const mockCreate = vi.fn();
const mockUpdate = vi.fn();
const mockGet = vi.fn();
const mockApiFetch = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({
    roles: ["secretario"],
    permissions: ["enrollments:create", "enrollments:update"],
  }),
}));

vi.mock("@/lib/api", () => ({
  apiFetch: (...args: unknown[]) => mockApiFetch(...args),
}));

vi.mock("@/domains/enrollments/api", () => ({
  listEnrollmentRequiredDocuments: () => mockListRequired(),
  createEnrollment: (...args: unknown[]) => mockCreate(...args),
  updateEnrollment: (...args: unknown[]) => mockUpdate(...args),
  getEnrollment: (...args: unknown[]) => mockGet(...args),
  completeEnrollment: vi.fn(),
  previewEnrollmentDocument: vi.fn(),
  generateEnrollmentDocument: vi.fn(),
}));

describe("EnrollmentWizard", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    mockPush.mockReset();
    mockReplace.mockReset();
    mockCreate.mockReset();
    mockUpdate.mockReset();
    mockGet.mockReset();
    mockListRequired.mockResolvedValue([]);
    mockApiFetch.mockImplementation((path: string) => {
      if (path === "/people") return Promise.resolve([]);
      if (path === "/associates")
        return Promise.resolve([
          {
            id: 1,
            firstName: "Ana",
            lastName: "Souza",
            enrollmentNumber: "2026001",
            phone: "35999990000",
          },
        ]);
      if (path === "/instruments") return Promise.resolve([]);
      return Promise.resolve([]);
    });
  });

  it("cancelsFirstStepWithoutSavingAndShowsAssociateThenDocuments", async () => {
    render(<EnrollmentWizard />);
    expect(await screen.findByRole("heading", { name: "Nova matrícula" })).toBeTruthy();
    expect(screen.getByRole("combobox", { name: /Associado/i })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(mockCreate).not.toHaveBeenCalled();
    expect(mockPush).toHaveBeenCalledWith("/gestao/secretaria/matriculas");

    fireEvent.click(screen.getByRole("combobox", { name: /Associado/i }));
    fireEvent.click(await screen.findByRole("option", { name: /Ana Souza/i }));
    fireEvent.click(screen.getByRole("button", { name: "Avançar" }));
    await waitFor(() => {
      expect(screen.getByText("Documentos")).toBeTruthy();
    });
  });

  it("savesDraftWhenRequested", async () => {
    mockCreate.mockResolvedValue({
      id: 9,
      payload: {},
      documents: [],
      status: "draft",
      currentStep: "documents",
    });
    render(<EnrollmentWizard />);
    await screen.findByRole("heading", { name: "Nova matrícula" });
    fireEvent.click(screen.getByRole("combobox", { name: /Associado/i }));
    fireEvent.click(await screen.findByRole("option", { name: /Ana Souza/i }));
    fireEvent.click(screen.getByRole("button", { name: "Salvar rascunho e sair" }));
    await waitFor(() => {
      expect(mockCreate).toHaveBeenCalled();
    });
    expect(mockPush).toHaveBeenCalledWith("/gestao/secretaria/matriculas");
  });

  it("validatesExistingDraftOnOpenAndKeepsUnreachedGuardianError", async () => {
    mockGet.mockResolvedValue({
      id: 4,
      status: "draft",
      currentStep: "personal",
      payload: {
        fullName: "Ana Souza",
        birthDate: "2015-04-10",
        phone: "(35) 99999-0000",
        isStudent: true,
      },
      documents: [],
    });
    render(<EnrollmentWizard enrollmentId={4} />);
    expect(await screen.findByRole("heading", { name: "Matrícula" })).toBeTruthy();
    expect(
      await screen.findByRole("button", {
        name: /Etapa 2: Responsável. Há campos com erro/,
      }),
    ).toBeTruthy();
  });

  it("opensRenewedEnrollmentAsEditableAfterDocumentsAreCleared", async () => {
    mockListRequired.mockResolvedValue([
      {
        id: 1,
        code: "ficha",
        name: "Ficha de inscrição",
        required: true,
        signatureRequired: true,
        minorOnly: false,
        active: true,
        sortOrder: 10,
        templateId: 8,
      },
    ]);
    mockGet.mockResolvedValue({
      id: 4,
      status: "draft",
      currentStep: "personal",
      enrollmentNumber: "2026012",
      payload: {
        fullName: "Ana Souza",
        birthDate: "1990-01-01",
        phone: "(35) 99999-0000",
        isStudent: true,
        student: {
          enrollmentDate: "2026-01-10",
          classGroup: "",
          level: "2",
        },
        selectedDocumentIds: [1],
      },
      documents: [],
    });
    render(<EnrollmentWizard enrollmentId={4} />);
    expect(await screen.findByRole("heading", { name: "Matrícula" })).toBeTruthy();
    await waitFor(() => {
      expect(
        screen.getByRole("textbox", { name: /Nome completo/i }),
      ).toHaveProperty("disabled", false);
    });
  });

  it("showsLinkedPersonNameWhenRenewalStoresNumericPersonId", async () => {
    mockApiFetch.mockImplementation((path: string) => {
      if (path === "/people") {
        return Promise.resolve([
          {
            id: 22,
            firstName: "Adriano",
            lastName: "Junqueira De Souza",
            phone: "35999990000",
            birthDate: "1990-01-01",
            isStudent: true,
            isMusician: false,
            guardianId: null,
            userId: null,
            user: null,
            registeredAt: "2026-01-10",
            status: "active",
          },
        ]);
      }
      if (path === "/instruments") return Promise.resolve([]);
      return Promise.resolve([]);
    });
    mockGet.mockResolvedValue({
      id: 1,
      status: "draft",
      currentStep: "personal",
      personId: 22,
      payload: {
        existingPersonId: 22,
        fullName: "Adriano Junqueira De Souza",
        birthDate: "1990-01-01",
        phone: "(35) 99999-0000",
        isStudent: true,
        student: {
          enrollmentDate: "2026-01-10",
          classGroup: "",
          level: "2",
        },
      },
      documents: [],
    });
    render(<EnrollmentWizard enrollmentId={1} />);
    expect(
      await screen.findByRole("combobox", {
        name: /Vincular pessoa já cadastrada: Adriano Junqueira De Souza/i,
      }),
    ).toBeTruthy();
  });

  it("keepsCompletedEnrollmentReadOnlyUntilRenewal", async () => {
    mockGet.mockResolvedValue({
      id: 4,
      status: "expiring",
      currentStep: "personal",
      enrollmentNumber: "2026012",
      payload: {
        fullName: "Ana Souza",
        birthDate: "1990-01-01",
        phone: "(35) 99999-0000",
      },
      documents: [],
    });
    render(<EnrollmentWizard enrollmentId={4} />);
    expect(await screen.findByRole("heading", { name: "Matrícula" })).toBeTruthy();
    await waitFor(() => {
      expect(
        screen.getByRole("textbox", { name: /Nome completo/i }),
      ).toHaveProperty("disabled", true);
    });
  });

  it("keepsAwaitingSignatureEditableAndBlocksCompleteUntilSignedUpload", async () => {
    mockListRequired.mockResolvedValue([
      {
        id: 1,
        code: "ficha",
        name: "Ficha de inscrição",
        required: true,
        signatureRequired: true,
        minorOnly: false,
        active: true,
        sortOrder: 10,
        templateId: 8,
      },
    ]);
    mockGet.mockResolvedValue({
      id: 4,
      status: "awaiting_signature",
      currentStep: "documents",
      payload: {
        fullName: "Ana Souza",
        birthDate: "1990-01-01",
        phone: "(35) 99999-0000",
        isStudent: true,
        student: {
          enrollmentDate: "2026-01-10",
          classGroup: "",
          level: "2",
        },
        selectedDocumentIds: [1],
      },
      documents: [
        {
          requiredDocumentId: 1,
          documentId: 99,
          fileUrl: "/documents/99/file",
          signed: false,
        },
      ],
    });
    render(<EnrollmentWizard enrollmentId={4} />);
    expect(
      await screen.findByText(
        "Documentos gerados. Envie as vias assinadas obrigatórias e efetive a matrícula.",
      ),
    ).toBeTruthy();
    const complete = await screen.findByRole("button", {
      name: "Efetivar matrícula",
    });
    expect(complete).toHaveProperty("disabled", true);
    expect(
      screen.getByRole("button", { name: "Enviar documento assinado" }),
    ).toBeTruthy();
  });
});
