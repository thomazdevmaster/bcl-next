import type { BoardPosition } from "@/domains/board/types";

/** Membro exposto em `/board-members/public` (sem dados sensíveis). */
export interface PublicBoardMember {
  personName: string;
  position: BoardPosition;
  positionLabel?: string;
}

/** Rótulos da página Sobre (cargos únicos, exceto conselho fiscal). */
export const BOARD_SOCIAL_OFFICE_LINES: {
  position: BoardPosition;
  label: string;
}[] = [
  { position: "presidente", label: "Presidente" },
  { position: "vice_presidente", label: "Vice-Presidente" },
  { position: "tesoureiro", label: "Tesoureiro" },
  { position: "vice_tesoureiro", label: "Vice-Tesoureiro" },
  { position: "secretario", label: "Secretário" },
  { position: "vice_secretario", label: "Vice-Secretário" },
  { position: "diretor_social", label: "Diretor Social" },
  { position: "diretor_patrimonio", label: "Diretor de Patrimônio" },
];

export interface BoardSobreDisplay {
  offices: { label: string; personName: string | null }[];
  fiscalCouncil: string[];
}

export function buildBoardSobreDisplay(
  members: PublicBoardMember[],
): BoardSobreDisplay {
  const byPosition = new Map<BoardPosition, PublicBoardMember>();
  for (const member of members) {
    if (member.position === "conselho_fiscal") continue;
    if (!byPosition.has(member.position)) {
      byPosition.set(member.position, member);
    }
  }

  const offices = BOARD_SOCIAL_OFFICE_LINES.map(({ position, label }) => ({
    label,
    personName: byPosition.get(position)?.personName?.trim() || null,
  }));

  const fiscalCouncil = members
    .filter((member) => member.position === "conselho_fiscal")
    .map((member) => member.personName.trim())
    .filter((name) => name.length > 0);

  return { offices, fiscalCouncil };
}