export const INTERNAL_AGENDA_ATTENDANCE_LABEL: Record<string, string> = {
  pending: "Pendente",
  confirmed: "Confirmou presença",
  declined: "Não poderá participar",
};

export function formatInternalAgendaAttendanceStatus(
  status: string | null | undefined,
): string {
  if (!status?.trim()) return "Pendente";
  return INTERNAL_AGENDA_ATTENDANCE_LABEL[status] ?? status;
}