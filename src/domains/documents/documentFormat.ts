export function formatDocumentDateTime(value: string | undefined | null): string {
  if (!value?.trim()) {
    return "—";
  }
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(value));
  } catch {
    return value;
  }
}

export function formatDocumentActor(value: string | undefined | null): string {
  if (!value?.trim()) {
    return "Sistema";
  }
  return value.trim();
}

export function documentTextOrPlaceholder(
  value: string | undefined | null,
): string {
  const text = value?.trim();
  return text ? text : "—";
}