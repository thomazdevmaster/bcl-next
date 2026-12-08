export const AUTH_LOGGED_IN_EVENT = "bcl:auth:logged-in";

export function emitAuthLoggedIn(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(AUTH_LOGGED_IN_EVENT));
}