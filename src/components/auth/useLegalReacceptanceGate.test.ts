// @vitest-environment jsdom
import { describe, expect, it, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";

vi.mock("@/domains/privacy/api", () => ({
  listPendingLegalAcceptances: vi.fn(),
}));

import { listPendingLegalAcceptances } from "@/domains/privacy/api";
import { useLegalReacceptanceGate } from "./useLegalReacceptanceGate";

describe("useLegalReacceptanceGate", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("abre o modal quando há pendências", async () => {
    vi.mocked(listPendingLegalAcceptances).mockResolvedValue([
      {
        code: "DOC-01",
        title: "Privacidade",
        requiredOnSignup: true,
        versionCode: "2026.2.0",
      },
    ]);

    const { result } = renderHook(() => useLegalReacceptanceGate(true));

    await waitFor(() => {
      expect(result.current.open).toBe(true);
    });
  });
});