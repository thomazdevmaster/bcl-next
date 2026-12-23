// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/api", () => ({
  apiFetch: vi.fn(),
}));

import { SignupApprovalActions } from "./SignupApprovalPanel";

describe("SignupApprovalActions", () => {
  afterEach(cleanup);

  it("mantém Aprovar cadastro desabilitado até marcar Cadastro correto", async () => {
    render(
      <SignupApprovalActions
        userId={12}
        minor={false}
        hasGuardian={false}
        onDone={() => undefined}
      />,
    );

    const approve = screen.getByRole("button", { name: /aprovar cadastro/i });
    expect(approve.hasAttribute("disabled")).toBe(true);

    await userEvent.click(
      screen.getByRole("checkbox", { name: /cadastro correto/i }),
    );

    expect(approve.hasAttribute("disabled")).toBe(false);
  });

  it("permite aprovar menor sem responsável com aviso de papel amigos", async () => {
    render(
      <SignupApprovalActions
        userId={12}
        minor
        hasGuardian={false}
        onDone={() => undefined}
      />,
    );

    expect(
      screen.getByText(/permanece só com papel amigos/i),
    ).toBeTruthy();

    const checkbox = screen.getByRole("checkbox", {
      name: /cadastro correto/i,
    }) as HTMLInputElement;
    expect(checkbox.disabled).toBe(false);

    await userEvent.click(checkbox);
    expect(
      screen.getByRole("button", { name: /aprovar cadastro/i }).hasAttribute(
        "disabled",
      ),
    ).toBe(false);
  });
});