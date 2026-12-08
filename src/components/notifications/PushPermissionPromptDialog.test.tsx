// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  PushPermissionPromptDialog,
  pushPermissionGreeting,
} from "./PushPermissionPromptDialog";

describe("pushPermissionGreeting", () => {
  it("uses first name when provided", () => {
    expect(pushPermissionGreeting("Maria")).toBe("Olá, Maria!");
  });

  it("falls back without name", () => {
    expect(pushPermissionGreeting("  ")).toBe("Olá!");
  });
});

describe("PushPermissionPromptDialog", () => {
  afterEach(() => {
    cleanup();
  });

  it("shows personalized greeting and settings hint", () => {
    render(
      <PushPermissionPromptDialog
        open
        busy={false}
        error={null}
        firstName="Helena"
        onAllow={vi.fn()}
        onDismiss={vi.fn()}
      />,
    );
    expect(screen.getByRole("heading", { name: /olá, helena!/i })).toBeTruthy();
    expect(screen.getByText(/configurações/i)).toBeTruthy();
    expect(screen.getByRole("link", { name: /configurações/i }).getAttribute("href")).toBe(
      "/configuracoes",
    );
  });

  it("calls onAllow when activating notifications", async () => {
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
    await user.click(screen.getByRole("button", { name: /ativar notificações/i }));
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