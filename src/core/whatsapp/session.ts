const DISMISS_SESSION_KEY = "bcl:whatsapp-consent:dismissed";

export function isWhatsAppConsentDismissedForSession(): boolean {
  if (typeof sessionStorage === "undefined") return false;
  return sessionStorage.getItem(DISMISS_SESSION_KEY) === "1";
}

export function dismissWhatsAppConsentForSession(): void {
  sessionStorage.setItem(DISMISS_SESSION_KEY, "1");
}