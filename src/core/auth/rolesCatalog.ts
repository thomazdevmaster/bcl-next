import { ACTION_LABEL, permissionKeysForRole, type Action, type Resource } from "@/core/auth/permissions";
import { DOMAINS } from "@/domains/catalog";

type CatalogAction = { action: string; label: string };
type CatalogResource = { resource: string; label: string; hint: string; actions: CatalogAction[] };
export type RolesCatalogGroup = { id: string; label: string; resources: CatalogResource[] };

const SCREEN_COPY: Partial<Record<Resource, { label: string; hint: string }>> = {
  study: {
    label: "Estudo",
    hint: "Treino com partitura e MIDI.",
  },
  games: {
    label: "Jogos",
    hint: "Jogos educativos na Minha Área.",
  },
  notifications: {
    label: "Notificações",
    hint: "Tela de alertas da gestão.",
  },
};

const ENTITY_COPY: Partial<Record<Resource, { label: string; hint: string }>> = {
  games: {
    label: "Jogos",
    hint: "Visibilidade de categorias e jogos cadastrados.",
  },
  presentations: {
    label: "Agenda",
    hint: "Eventos da agenda.",
  },
  notifications: {
    label: "Notificações",
    hint: "Enviar alertas a contas ativas e aprovadas.",
  },
};

/** Telas: a ação `read` libera ou esconde a tela. */
const SCREEN_ACTIONS: Partial<Record<Resource, Action[]>> = {
  portal: ["read"],
  study: ["read"],
  games: ["read"],
  games_catalog: ["read"],
  songs: ["read", "read_private_student", "read_private_musician"],
  media: ["read"],
  users: ["read"],
  people: ["read"],
  associates: ["read"],
  board: ["read"],
  patrimony: ["read"],
  instruments: ["read"],
  presentations: ["read"],
  homepage: ["read"],
  blogpage: ["read"],
  notifications: ["read"],
  documents: ["read"],
  internal_agenda: ["read"],
};

/** CRUDs e ações especiais. A visualização da tela fica em SCREEN_ACTIONS. */
const ENTITY_ACTIONS: Partial<Record<Resource, Action[]>> = {
  media: ["create", "update", "delete"],
  users: ["create", "update", "delete", "approve"],
  people: ["create", "update", "delete", "read_members", "view_sensitive"],
  associates: ["create", "update", "delete", "manage_links"],
  board: ["create", "update", "delete"],
  songs: ["create", "update", "delete"],
  patrimony: ["create", "update", "delete"],
  instruments: ["create", "update", "delete"],
  presentations: ["create", "update", "delete"],
  notifications: ["create"],
  games: ["update"],
  homepage: ["update"],
  blogpage: ["update"],
  documents: ["create", "update", "delete"],
  internal_agenda: ["create", "update", "delete"],
};

const SCREEN_ORDER = Object.keys(SCREEN_ACTIONS) as Resource[];
const ENTITY_ORDER = Object.keys(ENTITY_ACTIONS) as Resource[];

function describeResource(
  id: Resource,
  copy: Partial<Record<Resource, { label: string; hint: string }>>,
): { label: string; hint: string } {
  const domain = DOMAINS.find((item) => item.id === id);
  const extra = copy[id];
  return {
    label: extra?.label ?? domain?.label ?? id,
    hint: extra?.hint ?? domain?.description ?? "",
  };
}

function catalogResource(
  id: Resource,
  actions: Action[],
  copy: Partial<Record<Resource, { label: string; hint: string }>>,
): CatalogResource {
  const described = describeResource(id, copy);
  return {
    resource: id,
    label: described.label,
    hint: described.hint,
    actions: actions.map((action) => ({ action, label: ACTION_LABEL[action] })),
  };
}

export function allPermissionKeys(): string[] {
  const keys = new Set<string>();
  for (const source of [SCREEN_ACTIONS, ENTITY_ACTIONS]) {
    for (const [resource, actions] of Object.entries(source)) {
      for (const action of actions ?? []) keys.add(`${resource}:${action}`);
    }
  }
  return [...keys];
}

export function buildRolesCatalog(): RolesCatalogGroup[] {
  return [
    {
      id: "screens",
      label: "Telas",
      resources: SCREEN_ORDER.map((id) => catalogResource(id, SCREEN_ACTIONS[id] ?? [], SCREEN_COPY)),
    },
    {
      id: "entities",
      label: "Entidades",
      resources: ENTITY_ORDER.map((id) => catalogResource(id, ENTITY_ACTIONS[id] ?? [], ENTITY_COPY)),
    },
  ];
}

export function defaultPermissionsForCode(code: string): string[] {
  if (code === "admin") return allPermissionKeys();
  const fromMatrix = permissionKeysForRole(code);
  if (fromMatrix.length > 0) return fromMatrix;
  return [];
}
