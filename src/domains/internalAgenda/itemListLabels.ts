import type {
  InternalAgendaItemStatus,
  InternalAgendaVisibility,
} from "./types";

export type InternalAgendaItemStatusLabel =
  | InternalAgendaItemStatus
  | "cancelled";

export function internalAgendaStatusLabel(
  status: InternalAgendaItemStatusLabel,
): string {
  switch (status) {
    case "published":
      return "Publicado";
    case "cancelled":
      return "Cancelado";
    default:
      return "Rascunho";
  }
}

export function internalAgendaVisibilityLabel(
  visibility: InternalAgendaVisibility,
): string {
  return visibility === "public" ? "Pública" : "Interna";
}

export function internalAgendaItemDisplayTitle(title: string): string {
  const trimmed = title.trim();
  return trimmed || "Rascunho sem título";
}