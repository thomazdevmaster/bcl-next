// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { EnrollmentWorkspace } from "./EnrollmentWorkspace";

const session = vi.hoisted(() => ({
  roles: ["secretario"] as string[],
  permissions: [
    "enrollments:read",
    "enrollment_documents:read",
  ] as string[] | null,
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ roles: session.roles, permissions: session.permissions }),
}));

const mockList = vi.fn();

vi.mock("@/domains/enrollments/api", () => ({
  listEnrollments: (...args: unknown[]) => mockList(...args),
  deleteEnrollment: vi.fn(),
  getEnrollment: vi.fn(),
  renewEnrollment: vi.fn(),
  listEnrollmentRequiredDocuments: vi.fn().mockResolvedValue([]),
}));

vi.mock("@/domains/documents/templateApi", () => ({
  listDocumentTemplates: vi.fn().mockResolvedValue([]),
}));

describe("EnrollmentWorkspace", () => {
  beforeEach(() => {
    session.roles = ["secretario"];
    session.permissions = ["enrollments:read", "enrollment_documents:read"];
    mockList.mockReset();
    mockList.mockResolvedValue([]);
    window.matchMedia = () =>
      ({
        matches: true,
        media: "",
        onchange: null,
        addListener: () => undefined,
        removeListener: () => undefined,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        dispatchEvent: () => false,
      }) as MediaQueryList;
  });

  afterEach(() => {
    cleanup();
  });

  it("showsDocumentsTabWhenCatalogReadIsGranted", async () => {
    render(<EnrollmentWorkspace />);
    await waitFor(() => {
      expect(mockList).toHaveBeenCalled();
    });
    expect(
      screen.getByRole("tab", { name: /Documentos obrigatórios/i }),
    ).toBeTruthy();
  });

  it("showsEnrollmentNumberAsFirstColumnAndRenewForCycleStatuses", async () => {
    session.permissions = [
      "enrollments:read",
      "enrollments:update",
      "enrollment_documents:read",
    ];
    mockList.mockResolvedValue([
      {
        id: 8,
        status: "expiring",
        currentStep: "documents",
        enrollmentNumber: "2026012",
        personName: "Ana Souza",
        updatedAt: "2026-12-16T12:00:00Z",
        createdAt: "2026-01-10T12:00:00Z",
      },
    ]);
    render(<EnrollmentWorkspace />);
    const headers = await screen.findAllByRole("columnheader");
    expect(headers[0]?.textContent).toBe("Inscrição");
    expect(await screen.findByText("2026012")).toBeTruthy();
    expect(screen.getByText("A vencer")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Renovar" })).toBeTruthy();
  });

  it("hidesDocumentsTabWithoutEnrollmentDocumentsRead", async () => {
    session.roles = ["maestro"];
    session.permissions = ["enrollments:read"];
    render(<EnrollmentWorkspace />);
    await waitFor(() => {
      expect(mockList).toHaveBeenCalled();
    });
    expect(
      screen.queryByRole("tab", { name: /Documentos obrigatórios/i }),
    ).toBeNull();
  });
});
