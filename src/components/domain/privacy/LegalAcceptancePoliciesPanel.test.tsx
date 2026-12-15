// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LegalAcceptancePoliciesPanel } from "./LegalAcceptancePoliciesPanel";

const mockListPolicies = vi.fn();
const mockListDocuments = vi.fn();

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({
    roles: ["admin"],
    permissions: undefined,
  }),
}));

vi.mock("@/domains/privacy/api", () => ({
  listLegalAcceptancePolicies: (...args: unknown[]) => mockListPolicies(...args),
  createLegalAcceptancePolicy: vi.fn(),
  updateLegalAcceptancePolicy: vi.fn(),
  deleteLegalAcceptancePolicy: vi.fn(),
}));

vi.mock("@/domains/documents/api", () => ({
  listDocuments: (...args: unknown[]) => mockListDocuments(...args),
}));

describe("LegalAcceptancePoliciesPanel", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    mockListPolicies.mockResolvedValue([
      {
        id: 1,
        code: "DOC-03",
        title: "Termos de Uso",
        requiredOnSignup: true,
        active: true,
        sortOrder: 10,
        publishedVersionCode: "portal-checkbox",
        updatedAt: "2026-01-01T00:00:00Z",
      },
    ]);
    mockListDocuments.mockResolvedValue([]);
  });

  it("lista políticas carregadas da API", async () => {
    render(<LegalAcceptancePoliciesPanel />);
    await waitFor(() => {
      expect(screen.getByText("DOC-03")).toBeTruthy();
    });
    expect(screen.getByText("Termos de Uso")).toBeTruthy();
  });
});