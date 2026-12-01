// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { PublicAssociate } from "@/domains/associates/types";

vi.mock("@/domains/associates/api", () => ({
  listPublicAssociates: vi.fn(),
}));

import { listPublicAssociates } from "@/domains/associates/api";

const associate = (overrides: Partial<PublicAssociate> = {}): PublicAssociate => ({
  id: 1,
  fullName: "Ana Oliveira",
  registeredAt: "2019-03-15",
  categoryName: "Efetivo",
  ...overrides,
});

describe("AssociadosPublicPage", () => {
  afterEach(cleanup);

  it("rendersPublicAssociatesSortedByName", async () => {
    vi.mocked(listPublicAssociates).mockResolvedValueOnce([
      associate({ id: 2, fullName: "Zeca Silva" }),
      associate({ id: 1, fullName: "Ana Oliveira" }),
    ]);
    const { default: AssociadosPublicPage } = await import("./page");
    render(<AssociadosPublicPage />);

    const table = await screen.findByRole("table");
    const rows = within(table).getAllByRole("row").slice(1);
    expect(rows.map((row) => row.textContent)).toEqual([
      expect.stringContaining("Ana Oliveira"),
      expect.stringContaining("Zeca Silva"),
    ]);
    expect(listPublicAssociates).toHaveBeenCalledTimes(1);
  });

  it("showsRetryableErrorWhenRequestFails", async () => {
    vi.mocked(listPublicAssociates).mockReset();
    vi.mocked(listPublicAssociates)
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce([associate()]);
    const { default: AssociadosPublicPage } = await import("./page");
    render(<AssociadosPublicPage />);

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain("Não foi possível carregar");

    fireEvent.click(
      screen.getByRole("button", { name: /tentar novamente/i }),
    );

    expect(await screen.findByRole("table")).toBeTruthy();
    expect(within(screen.getByRole("table")).getByText("Ana Oliveira")).toBeTruthy();
    expect(listPublicAssociates).toHaveBeenCalledTimes(2);
  });
});