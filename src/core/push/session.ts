const DISMISS_SESSION_KEY = "bcl:push-prompt:dismissed";

export function isPushPromptDismissedForSession(): boolean {
  if (typeof sessionStorage === "undefined") return false;
  return sessionStorage.getItem(DISMISS_SESSION_KEY) === "1";
}

export function dismissPushPromptForSession(): void {
  sessionStorage.setItem(DISMISS_SESSION_KEY, "1");
}