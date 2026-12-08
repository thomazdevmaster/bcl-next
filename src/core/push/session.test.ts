// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";

import {
  dismissPushPromptForSession,
  isPushPromptDismissedForSession,
} from "./session";

describe("push session dismiss", () => {
  afterEach(() => {
    sessionStorage.clear();
  });

  it("starts not dismissed", () => {
    expect(isPushPromptDismissedForSession()).toBe(false);
  });

  it("marks dismissed for the session", () => {
    dismissPushPromptForSession();
    expect(isPushPromptDismissedForSession()).toBe(true);
  });
});