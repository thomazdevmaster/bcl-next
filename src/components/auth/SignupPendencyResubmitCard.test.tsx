// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { SessionUser } from "@/contexts/AuthContext";

const resubmitSignupForReview = vi.fn();

vi.mock("@/domains/users/signupResubmit", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/domains/users/signupResubmit")>();
  return {
    ...actual,
    resubmitSignupForReview: (...args: unknown[]) => resubmitSignupForReview(...args),
  };
});

import { SignupPendencyResubmitCard } from "./SignupPendencyResubmitCard";

const baseUser = {
  id: 1,
  username: "maria",
  name: "Maria",
  roles: ["amigos"],
  personId: 1,
  isActive: true,
  approvalStatus: "awaiting_approval",
  signupPendencyMessage: "Informe o CPF.",
} as SessionUser;

describe("SignupPendencyResubmitCard", () => {
  afterEach(cleanup);

  it("desabilita envio até resubmitEnabled", async () => {
    render(
      <SignupPendencyResubmitCard
        user={baseUser}
        resubmitEnabled={false}
        onSessionUpdated={() => undefined}
      />,
    );

    const submit = screen.getByRole("button", {
      name: /enviar para nova análise/i,
    });
    expect(submit.hasAttribute("disabled")).toBe(true);
    expect(
      screen.getByText(/salve as mudanças no perfil/i),
    ).toBeTruthy();
  });

  it("envia mensagem opcional após salvar", async () => {
    const onSessionUpdated = vi.fn();
    resubmitSignupForReview.mockResolvedValue({
      ...baseUser,
      signupPendencyMessage: null,
    });

    render(
      <SignupPendencyResubmitCard
        user={baseUser}
        resubmitEnabled
        onSessionUpdated={onSessionUpdated}
      />,
    );

    await userEvent.type(
      screen.getByLabelText(/mensagem para a secretaria/i),
      "Corrigi o telefone.",
    );
    await userEvent.click(
      screen.getByRole("button", { name: /enviar para nova análise/i }),
    );

    await waitFor(() => {
      expect(resubmitSignupForReview).toHaveBeenCalledWith("Corrigi o telefone.");
    });
    expect(onSessionUpdated).toHaveBeenCalled();
  });
});