// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  WhatsAppConsentPromptDialog,
  whatsAppConsentGreeting,
} from "./WhatsAppConsentPromptDialog";

describe("whatsAppConsentGreeting", () => {
  it("uses first name when provided", () => {
    expect(whatsAppConsentGreeting("Ana")).toBe("Olá, Ana!");
  });
});

describe("WhatsAppConsentPromptDialog", () => {
  afterEach(() => {
    cleanup();
  });

  it("shows phone field and accept action", async () => {
    const user = userEvent.setup();
    const onAllow = vi.fn();
    render(
      <WhatsAppConsentPromptDialog
        open
        busy={false}
        error={null}
        phone="(35) 99999-8888"
        firstName="Ana"
        onPhoneChange={vi.fn()}
        onAllow={onAllow}
        onDismiss={vi.fn()}
      />,
    );
    expect(screen.getByLabelText(/telefone \(whatsapp\)/i)).toBeTruthy();
    await user.click(
      screen.getByRole("button", { name: /aceitar comunicação por whatsapp/i }),
    );
    expect(onAllow).toHaveBeenCalled();
  });
});