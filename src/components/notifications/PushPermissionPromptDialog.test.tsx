// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { PushPermissionPromptDialog } from "./PushPermissionPromptDialog";

describe("PushPermissionPromptDialog", () => {
  afterEach(() => {
    cleanup();
  });

  it("calls onAllow when permission is default", async () => {
    const user = userEvent.setup();
    const onAllow = vi.fn();
    render(
      <PushPermissionPromptDialog
        open
        busy={false}
        error={null}
        onAllow={onAllow}
        onDismiss={vi.fn()}
      />,
    );
    await user.click(screen.getByRole("button", { name: /permitir notificações/i }));
    expect(onAllow).toHaveBeenCalled();
  });

  it("dismiss stores session via handler", async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    render(
      <PushPermissionPromptDialog
        open
        busy={false}
        error={null}
        onAllow={vi.fn()}
        onDismiss={onDismiss}
      />,
    );
    await user.click(screen.getByRole("button", { name: /agora não/i }));
    expect(onDismiss).toHaveBeenCalled();
  });
});