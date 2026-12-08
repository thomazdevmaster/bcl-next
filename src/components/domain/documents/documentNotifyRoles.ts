import type { AuthenticatedRole } from "@/core/auth/roles";

import type { IconSelectOption } from "@/components/shared/IconSelect";

const ROLE_ICON: Partial<Record<AuthenticatedRole, string>> = {
  amigos: "groups",
  aluno: "school",
  musico: "music_note",
  socio: "badge",
  secretario: "folder_shared",
  maestro: "queue_music",
  admin: "admin_panel_settings",
};

/**
 * Chave só no multiselect; na API vira `audience.boardMembers`.
 * Inválida como código de papel no backend (`^[a-z][a-z0-9_]{1,31}$` com prefixo reservado).
 */
export const DOCUMENT_AUDIENCE_BOARD_KEY = "x_bcl_audience_board";

/** Papéis que não entram na audiência de documentos. */
export const DOCUMENT_AUDIENCE_EXCLUDED_ROLE_CODES = new Set([
  "public",
  DOCUMENT_AUDIENCE_BOARD_KEY,
]);

export function documentAudienceRoleIcon(code: string): string {
  return ROLE_ICON[code as AuthenticatedRole] ?? "badge";
}

export function buildDocumentNotifyAudienceProfileOptions(
  roles: ReadonlyArray<{ code: string; name: string }>,
  extraSelectedRoleKeys: readonly string[] = [],
): IconSelectOption<string>[] {
  const byCode = new Map<string, IconSelectOption<string>>();

  for (const role of roles) {
    const code = role.code?.trim();
    if (!code || DOCUMENT_AUDIENCE_EXCLUDED_ROLE_CODES.has(code)) continue;
    byCode.set(code, {
      value: code,
      label: role.name?.trim() || code,
      icon: documentAudienceRoleIcon(code),
    });
  }

  for (const code of extraSelectedRoleKeys) {
    const trimmed = code.trim();
    if (
      !trimmed ||
      trimmed === DOCUMENT_AUDIENCE_BOARD_KEY ||
      DOCUMENT_AUDIENCE_EXCLUDED_ROLE_CODES.has(trimmed) ||
      byCode.has(trimmed)
    ) {
      continue;
    }
    byCode.set(trimmed, {
      value: trimmed,
      label: trimmed,
      icon: documentAudienceRoleIcon(trimmed),
    });
  }

  const roleOptions = [...byCode.values()].sort((a, b) =>
    a.label.localeCompare(b.label, "pt-BR"),
  );

  return [
    ...roleOptions,
    {
      value: DOCUMENT_AUDIENCE_BOARD_KEY,
      label: "Diretoria",
      icon: "corporate_fare",
    },
  ];
}

export function mergeDocumentAudienceProfileSelection(
  roleKeys: readonly string[],
  boardMembers: boolean,
): string[] {
  const normalized = roleKeys.filter(
    (code) =>
      code.trim() !== "" && code !== DOCUMENT_AUDIENCE_BOARD_KEY,
  );
  return boardMembers
    ? [...normalized, DOCUMENT_AUDIENCE_BOARD_KEY]
    : normalized;
}

export function splitDocumentAudienceProfileSelection(
  values: readonly string[],
): { roleKeys: string[]; boardMembers: boolean } {
  const boardMembers = values.includes(DOCUMENT_AUDIENCE_BOARD_KEY);
  const roleKeys = [
    ...new Set(
      values.filter(
        (item) =>
          item.trim() !== "" && item !== DOCUMENT_AUDIENCE_BOARD_KEY,
      ),
    ),
  ];
  return { roleKeys, boardMembers };
}