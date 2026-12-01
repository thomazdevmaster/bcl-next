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

/** IDs nativos do `bcl-api` (`PermissionCatalog`). */
const API_SCREEN_GROUP_IDS = new Set(["screens"]);
const API_ENTITY_GROUP_IDS = new Set(["entities"]);

/** IDs do espelho local `buildRolesCatalog()` no frontend. */
const LOCAL_SCREEN_GROUP_IDS = new Set(["portal", "myarea"]);
const LOCAL_ENTITY_GROUP_IDS = new Set(["gestao"]);

const ACTION_ORDER = new Map(ACTIONS.map((action, index) => [action, index]));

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
