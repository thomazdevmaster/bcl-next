const INVITE_COOLDOWN_MS = 3 * 24 * 60 * 60 * 1000;

export function canResendInternalAgendaInvite(
  invitedAt?: string | null,
  nowMs = Date.now(),
): boolean {
  if (!invitedAt) return true;
  const sent = new Date(invitedAt).getTime();
  if (Number.isNaN(sent)) return true;
  return nowMs - sent >= INVITE_COOLDOWN_MS;
}

export function formatInternalAgendaInviteSentAt(value?: string | null): string {
  if (!value) return "—";
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      dateStyle: "short",
      timeStyle: "short",
      timeZone: "America/Sao_Paulo",
    }).format(new Date(value));
  } catch {
    return value;
  }
}