import type { Auditable, EntityId } from "@/domains/shared";

export const BOARD_POSITION_VALUES = [
  "presidente",
  "vice_presidente",
  "tesoureiro",
  "vice_tesoureiro",
  "secretario",
  "vice_secretario",
  "diretor_social",
  "diretor_patrimonio",
  "conselho_fiscal",
] as const;

export type BoardPosition = (typeof BOARD_POSITION_VALUES)[number];

export const BOARD_POSITION_LABELS: Record<BoardPosition, string> = {
  presidente: "Presidente",
  vice_presidente: "Vice-presidente",
  tesoureiro: "Tesoureiro",
  vice_tesoureiro: "Vice-tesoureiro",
  secretario: "Secretário",
  vice_secretario: "Vice-secretário",
  diretor_social: "Diretor social",
  diretor_patrimonio: "Diretor de patrimônio",
  conselho_fiscal: "Conselho fiscal",
};

export const BOARD_POSITION_OPTIONS = BOARD_POSITION_VALUES.map((value) => ({
  value,
  label: BOARD_POSITION_LABELS[value],
  icon:
    value === "conselho_fiscal"
      ? "groups"
      : value.startsWith("vice_")
        ? "person"
        : value.includes("diretor")
          ? "volunteer_activism"
          : value === "tesoureiro" || value === "vice_tesoureiro"
            ? "savings"
            : value === "secretario" || value === "vice_secretario"
              ? "edit_note"
              : "military_tech",
}));

export function boardPositionLabel(value: unknown): string {
  const key = String(value ?? "") as BoardPosition;
  return BOARD_POSITION_LABELS[key] ?? "—";
}

export interface BoardMember extends Auditable {
  id: EntityId;
  personId: EntityId;
  personName: string;
  position: BoardPosition;
  positionLabel?: string;
  startedAt: string;
}