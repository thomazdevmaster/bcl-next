import type { DocumentRecord } from "./types";

export function documentFileExtension(
  record: Pick<DocumentRecord, "hasFile" | "originalFilename">,
): string | null {
  if (!record.hasFile) {
    return null;
  }
  const name = record.originalFilename?.trim();
  if (!name) {
    return null;
  }
  const dot = name.lastIndexOf(".");
  if (dot < 0 || dot === name.length - 1) {
    return null;
  }
  const ext = name.slice(dot + 1).trim().toLowerCase();
  return ext || null;
}

/** Rótulo curto para tabela (extensão em maiúsculas ou travessão). */
export function documentFileTypeLabel(
  record: Pick<DocumentRecord, "hasFile" | "originalFilename">,
): string {
  const ext = documentFileExtension(record);
  return ext ? ext.toUpperCase() : "—";
}