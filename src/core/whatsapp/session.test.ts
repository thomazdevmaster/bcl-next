// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";

import {
  dismissWhatsAppConsentForSession,
  isWhatsAppConsentDismissedForSession,
} from "./session";

describe("whatsapp consent session dismiss", () => {
  afterEach(() => {
    sessionStorage.clear();
  });

  it("starts not dismissed", () => {
    expect(isWhatsAppConsentDismissedForSession()).toBe(false);
  });

  it("marks dismissed for the session", () => {
    dismissWhatsAppConsentForSession();
    expect(isWhatsAppConsentDismissedForSession()).toBe(true);
  });
});