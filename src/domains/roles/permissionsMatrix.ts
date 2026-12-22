import { ACTION_LABEL, ACTIONS } from "@/core/auth/permissions";

import type { RolesCatalogGroup, RolesCatalogResource } from "./types";

export type PermissionMatrixColumn = {
  action: string;
  label: string;
};

export type PermissionMatrixRow = {
  resource: string;
  label: string;
  hint: string;
  actions: Set<string>;
};

export type PermissionMatrixSection = {
  id: "screens" | "entities";
  label: string;
  description: string;
  columns: PermissionMatrixColumn[];
  rows: PermissionMatrixRow[];
};

export type PermissionWorkspaceActionKind = "crud" | "special";

export type PermissionWorkspaceAction = {
  action: string;
  label: string;
  kind: PermissionWorkspaceActionKind;
  icon?: string;
};

export type PermissionWorkspaceCard = {
  resource: string;
  label: string;
  hint: string;
  /** Quando o catálogo inclui `read`, a UI mostra o toggle «Acessar tela». */
  hasAccessToggle: boolean;
  actions: PermissionWorkspaceAction[];
};

export type PermissionWorkspaceGroup = {
  id: string;
  label: string;
  cards: PermissionWorkspaceCard[];
};

/** IDs nativos do `bcl-api` (`PermissionCatalog`). */
const API_SCREEN_GROUP_IDS = new Set(["screens"]);
const API_ENTITY_GROUP_IDS = new Set(["entities"]);

/** IDs do espelho local `buildRolesCatalog()` no frontend. */
const LOCAL_SCREEN_GROUP_IDS = new Set(["portal", "myarea"]);
const LOCAL_ENTITY_GROUP_IDS = new Set(["gestao"]);

const ACTION_ORDER = new Map(ACTIONS.map((action, index) => [action, index]));

const CRUD_ACTIONS = new Set(["create", "update", "delete"]);

const ACCESS_ACTION = "read";

const WORKSPACE_GROUP_ORDER = [
  "secretaria",
  "minha_area",
  "gestao",
  "outros",
] as const;

const WORKSPACE_GROUP_LABEL: Record<
  (typeof WORKSPACE_GROUP_ORDER)[number],
  string
> = {
  secretaria: "Secretaria",
  minha_area: "Minha área",
  gestao: "Gestão",
  outros: "Outros",
};

/** Agrupa recursos no mesmo eixo do menu autenticado. */
const RESOURCE_WORKSPACE_GROUP: Record<
  string,
  (typeof WORKSPACE_GROUP_ORDER)[number]
> = {
  associates: "secretaria",
  associate_registrations: "secretaria",
  documents: "secretaria",
  document_templates: "secretaria",
  privacy: "secretaria",
  polls: "secretaria",
  media: "secretaria",
  internal_agenda: "secretaria",
  enrollments: "secretaria",
  enrollment_documents: "secretaria",
  whatsapp: "secretaria",
  pendencies: "minha_area",
  study: "minha_area",
  games: "minha_area",
  songs: "minha_area",
  games_catalog: "gestao",
  users: "gestao",
  people: "gestao",
  board: "gestao",
  patrimony: "gestao",
  instruments: "gestao",
  homepage: "gestao",
  blogpage: "gestao",
  notifications: "gestao",
  portal: "gestao",
};

const SPECIAL_ACTION_ICON: Record<string, string> = {
  manage_links: "link",
  approve: "verified_user",
  view_sensitive: "visibility",
  read_members: "groups",
  read_private_student: "lock",
  read_private_musician: "lock",
  manage_roles: "admin_panel_settings",
  assign_admin: "shield_person",
};

const SPECIAL_ACTION_LABEL: Record<string, string> = {
  manage_links: "Gerar e revogar links",
};

export function permissionKey(resource: string, action: string): string {
  return `${resource}:${action}`;
}

export function hasPermission(
  permissions: readonly string[],
  resource: string,
  action: string,
): boolean {
  return permissions.includes(permissionKey(resource, action));
}

export function togglePermission(
  permissions: readonly string[],
  resource: string,
  action: string,
): string[] {
  const key = permissionKey(resource, action);
  return permissions.includes(key)
    ? permissions.filter((item) => item !== key)
    : [...permissions, key];
}

/**
 * Liga ou desliga o acesso à tela (`read`).
 * Ao desligar, remove todas as permissões daquele recurso (ações ficam bloqueadas na UI).
 */
export function setResourceAccess(
  permissions: readonly string[],
  resource: string,
  enabled: boolean,
): string[] {
  const withoutResource = permissions.filter(
    (item) => !item.startsWith(`${resource}:`),
  );
  if (!enabled) return withoutResource;
  return [...withoutResource, permissionKey(resource, ACCESS_ACTION)];
}

export function resourceHasAnyPermission(
  permissions: readonly string[],
  resource: string,
): boolean {
  const prefix = `${resource}:`;
  return permissions.some((item) => item.startsWith(prefix));
}

/** Todas as chaves `recurso:ação` presentes no catálogo (API ou espelho local). */
export function collectCatalogPermissionKeys(
  catalog: RolesCatalogGroup[],
): string[] {
  const keys = new Set<string>();
  for (const group of catalog) {
    for (const resource of group.resources) {
      for (const action of resource.actions) {
        keys.add(permissionKey(resource.resource, action.action));
      }
    }
  }
  return [...keys];
}

/** Remove chaves legadas que ainda podem vir do banco, mas não existem mais no catálogo. */
export function sanitizeRolePermissions(
  permissions: readonly string[],
  catalog: RolesCatalogGroup[],
): string[] {
  const allowed = new Set(collectCatalogPermissionKeys(catalog));
  return permissions.filter((key) => allowed.has(key));
}

function actionSortValue(action: string): number {
  return ACTION_ORDER.get(action as (typeof ACTIONS)[number]) ?? 1000 + action.length;
}

function buildColumns(resources: RolesCatalogResource[]): PermissionMatrixColumn[] {
  const labels = new Map<string, string>();
  for (const resource of resources) {
    for (const action of resource.actions) {
      if (!labels.has(action.action)) {
        labels.set(
          action.action,
          action.label ||
            ACTION_LABEL[action.action as keyof typeof ACTION_LABEL] ||
            action.action,
        );
      }
    }
  }
  return [...labels.entries()]
    .sort(([left], [right]) => actionSortValue(left) - actionSortValue(right))
    .map(([action, label]) => ({ action, label }));
}

function buildRows(resources: RolesCatalogResource[]): PermissionMatrixRow[] {
  return resources.map((resource) => ({
    resource: resource.resource,
    label: resource.label,
    hint: resource.hint,
    actions: new Set(resource.actions.map((item) => item.action)),
  }));
}

function collectResources(
  catalog: RolesCatalogGroup[],
  groupIds: Set<string>,
): RolesCatalogResource[] {
  const seen = new Set<string>();
  const resources: RolesCatalogResource[] = [];
  for (const group of catalog) {
    if (!groupIds.has(group.id)) continue;
    for (const resource of group.resources) {
      if (seen.has(resource.resource)) continue;
      seen.add(resource.resource);
      resources.push(resource);
    }
  }
  return resources;
}

function catalogUsesApiGroupIds(catalog: RolesCatalogGroup[]): boolean {
  return catalog.some(
    (group) =>
      API_SCREEN_GROUP_IDS.has(group.id) || API_ENTITY_GROUP_IDS.has(group.id),
  );
}

function pushSection(
  sections: PermissionMatrixSection[],
  id: PermissionMatrixSection["id"],
  label: string,
  description: string,
  resources: RolesCatalogResource[],
) {
  if (resources.length === 0) return;
  sections.push({
    id,
    label,
    description,
    columns: buildColumns(resources),
    rows: buildRows(resources),
  });
}

export function buildPermissionMatrixSections(
  catalog: RolesCatalogGroup[],
): PermissionMatrixSection[] {
  const sections: PermissionMatrixSection[] = [];
  const useApiIds = catalogUsesApiGroupIds(catalog);

  const screenIds = useApiIds ? API_SCREEN_GROUP_IDS : LOCAL_SCREEN_GROUP_IDS;
  const entityIds = useApiIds ? API_ENTITY_GROUP_IDS : LOCAL_ENTITY_GROUP_IDS;

  pushSection(
    sections,
    "screens",
    "Telas",
    "Permissões de visualização das telas do portal, da área do músico e da gestão.",
    collectResources(catalog, screenIds),
  );
  pushSection(
    sections,
    "entities",
    "Entidades",
    "Permissões de CRUD e ações especiais nas entidades.",
    collectResources(catalog, entityIds),
  );

  return sections;
}

function mergeCatalogResources(
  catalog: RolesCatalogGroup[],
): RolesCatalogResource[] {
  const byId = new Map<string, RolesCatalogResource>();
  for (const group of catalog) {
    for (const resource of group.resources) {
      const existing = byId.get(resource.resource);
      if (!existing) {
        byId.set(resource.resource, {
          ...resource,
          actions: [...resource.actions],
        });
        continue;
      }
      const seen = new Set(existing.actions.map((item) => item.action));
      for (const action of resource.actions) {
        if (seen.has(action.action)) continue;
        seen.add(action.action);
        existing.actions.push(action);
      }
      if (!existing.hint && resource.hint) existing.hint = resource.hint;
      if (!existing.label && resource.label) existing.label = resource.label;
    }
  }
  return [...byId.values()];
}

function actionLabel(action: string, catalogLabel?: string): string {
  return (
    SPECIAL_ACTION_LABEL[action] ||
    catalogLabel ||
    ACTION_LABEL[action as keyof typeof ACTION_LABEL] ||
    action
  );
}

function toWorkspaceCard(resource: RolesCatalogResource): PermissionWorkspaceCard {
  const hasAccessToggle = resource.actions.some(
    (item) => item.action === ACCESS_ACTION,
  );
  const actions: PermissionWorkspaceAction[] = resource.actions
    .filter((item) => item.action !== ACCESS_ACTION)
    .sort((left, right) => actionSortValue(left.action) - actionSortValue(right.action))
    .map((item) => {
      const kind: PermissionWorkspaceActionKind = CRUD_ACTIONS.has(item.action)
        ? "crud"
        : "special";
      return {
        action: item.action,
        label: actionLabel(item.action, item.label),
        kind,
        icon: SPECIAL_ACTION_ICON[item.action],
      };
    });

  return {
    resource: resource.resource,
    label: resource.label,
    hint: resource.hint,
    hasAccessToggle,
    actions,
  };
}

export function buildPermissionWorkspaceGroups(
  catalog: RolesCatalogGroup[],
): PermissionWorkspaceGroup[] {
  const cards = mergeCatalogResources(catalog).map(toWorkspaceCard);
  const buckets = new Map<string, PermissionWorkspaceCard[]>();

  for (const card of cards) {
    const groupId = RESOURCE_WORKSPACE_GROUP[card.resource] ?? "outros";
    const list = buckets.get(groupId) ?? [];
    list.push(card);
    buckets.set(groupId, list);
  }

  return WORKSPACE_GROUP_ORDER.flatMap((id) => {
    const groupCards = buckets.get(id);
    if (!groupCards?.length) return [];
    return [
      {
        id,
        label: WORKSPACE_GROUP_LABEL[id],
        cards: groupCards,
      },
    ];
  });
}
