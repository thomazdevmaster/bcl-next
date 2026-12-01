// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { Associate } from "@/domains/associates/types";
import { ApiError } from "@/lib/api";

const navigateParams = { token: "abc123" };

vi.mock("next/navigation", () => ({
  useParams: () => navigateParams,
}));

vi.mock("@/domains/associates/api", () => ({
  getAssociateFormByToken: vi.fn(),
  updateAssociateByToken: vi.fn(),
  uploadAssociatePhotoByToken: vi.fn(),
}));

import {
  getAssociateFormByToken,
  updateAssociateByToken,
} from "@/domains/associates/api";

const baseAssociate: Associate = {
  id: 1,
  enrollmentNumber: "0001",
  registeredAt: "2018-01-01",
  categoryId: 2,
  firstName: "Paulo",
  lastName: "Souza",
  phone: "(31) 98888-7777",
  wantsUser: false,
  isUser: false,
  status: "active",
  personId: 10,
  createdAt: "2018-01-01T00:00:00.000Z",
  updatedAt: "2018-01-01T00:00:00.000Z",
};

describe("AssociadoAtualizarPage", () => {
  afterEach(cleanup);

  it("showsExpiredStateWhenTokenIsGone", async () => {
    vi.mocked(getAssociateFormByToken).mockRejectedValueOnce(
      new ApiError("Gone", 410),
    );
    const { default: Page } = await import("./page");
    render(<Page />);

    expect(await screen.findByRole("heading", { name: /link expirado/i })).toBeTruthy();
  });

  it("submitsSelfServiceForm", async () => {
    vi.mocked(getAssociateFormByToken).mockResolvedValueOnce(baseAssociate);
    vi.mocked(updateAssociateByToken).mockResolvedValueOnce({
      ...baseAssociate,
      firstName: "Paulo",
    });
    const user = userEvent.setup();
    const { default: Page } = await import("./page");
    render(<Page />);

    await screen.findByRole("heading", { name: /atualizar cadastro/i });
    expect(screen.getByText(/selecionar foto/i)).toBeTruthy();
    expect(screen.queryByLabelText(/url da foto/i)).toBeNull();
    expect(screen.queryByLabelText(/observações/i)).toBeNull();
    expect(screen.getByLabelText(/quero ser usuário do portal/i)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /salvar dados/i }));

    await waitFor(() =>
      expect(updateAssociateByToken).toHaveBeenCalledWith(
        navigateParams.token,
        expect.objectContaining({
          firstName: "Paulo",
          lastName: "Souza",
          wantsUser: false,
        }),
      ),
    );
    expect(
      await screen.findByRole("heading", { name: /dados atualizados/i }),
    ).toBeTruthy();
  });

  it("hidesAccessOptionWhenAlreadyUser", async () => {
    vi.mocked(getAssociateFormByToken).mockResolvedValueOnce({
      ...baseAssociate,
      isUser: true,
    });
    const { default: Page } = await import("./page");
    render(<Page />);

    await screen.findByRole("heading", { name: /atualizar cadastro/i });
    expect(screen.queryByLabelText(/quero ser usuário do portal/i)).toBeNull();
  });
});