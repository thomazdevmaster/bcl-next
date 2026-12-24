/** Exibe `YYYY-MM-DD` (ou ISO que começa assim) em dd/mm/aaaa sem mudar o dia por fuso. */
export function formatIsoDateForDisplay(iso: string): string {
  const trimmed = iso.trim();
  if (!trimmed) return "";
  const [year, month, day] = trimmed.slice(0, 10).split("-");
  if (!year || !month || !day || year.length !== 4) return trimmed;
  return `${day}/${month}/${year}`;
}

const ISO_DATE_PREFIX = /^\d{4}-\d{2}-\d{2}/;

export function formatDateOnlyCell(value: unknown): string {
  if (value == null || value === "") return "—";
  const raw = String(value).trim();
  if (!ISO_DATE_PREFIX.test(raw)) return "—";
  return formatIsoDateForDisplay(raw);
}