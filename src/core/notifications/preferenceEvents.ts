/** Dispare após aceite ou desligue do canal WhatsApp para recarregar preferências. */
export const NOTIFICATION_PREFERENCES_INVALIDATE_EVENT =
  "bcl:notification-preferences-invalidate";

export function invalidateNotificationPreferences(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(NOTIFICATION_PREFERENCES_INVALIDATE_EVENT));
}