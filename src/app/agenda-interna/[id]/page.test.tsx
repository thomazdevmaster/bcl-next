// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useParams: () => ({ id: "5" }),
}));

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({
    isHydrated: true,
    isLoggedIn: true,
  }),
}));

vi.mock("@/domains/internalAgenda/api", () => ({
  getInternalAgendaParticipantView: vi.fn().mockResolvedValue({
    title: "Reunião",
    venue: "Sede",
    myParticipation: { attendanceStatus: "pending" },
  }),
  confirmInternalAgendaAttendance: vi.fn(),
  confirmInternalAgendaAwareness: vi.fn(),
}));

describe("AgendaInternaParticipantPage", () => {
  afterEach(cleanup);

  it("mostra status de participação em português", async () => {
    const { default: Page } = await import("./page");
    render(<Page />);
    expect(await screen.findByText(/Status:\s*Pendente/)).toBeTruthy();
    expect(screen.queryByText(/Status:\s*pending/i)).toBeNull();
  });
});