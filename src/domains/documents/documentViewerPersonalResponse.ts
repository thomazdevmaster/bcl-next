import type { DocumentRecord } from "./types";

/** Destinatário com ciência/presença pendente ou já respondida — não confundir com totais da gestão. */
export function viewerHasPersonalDocumentResponse(
  record: Pick<
    DocumentRecord,
    | "pendingAwareness"
    | "pendingAttendance"
    | "aware"
    | "awarenessIgnored"
    | "awarenessDeclined"
    | "attendanceConfirmed"
  >,
): boolean {
  return Boolean(
    record.pendingAwareness ||
      record.pendingAttendance ||
      record.aware ||
      record.awarenessIgnored ||
      record.awarenessDeclined === true ||
      record.attendanceConfirmed,
  );
}