const ALLOWED_FILENAME =
  /\.(pdf|jpe?g|png|webp|docx|odt)$/i;

export function titleFromFilename(name: string): string {
  const base = name.trim();
  const dot = base.lastIndexOf(".");
  const stem = dot > 0 ? base.slice(0, dot).trim() : base;
  return stem.length > 200 ? stem.slice(0, 200) : stem || "Documento sem título";
}

export function isAllowedDocumentFilename(name: string): boolean {
  return ALLOWED_FILENAME.test(name.trim());
}

export function fileWithName(file: File, filename: string): File {
  const nextName = filename.trim();
  if (!nextName || nextName === file.name) {
    return file;
  }
  return new File([file], nextName, { type: file.type, lastModified: file.lastModified });
}