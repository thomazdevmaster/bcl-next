import type { AccessRoles, Role } from "./roles";
import { hasRole, isPrivilegedRole } from "./roles";

export const RESOURCES = [
  "portal",
  "pendencies",
  "study",
  "games",
  "games_catalog",
  "users",
  "people",
  "associates",
  "associate_registrations",
  "board",
  "songs",
  "patrimony",
  "instruments",
  "media",
  "notifications",
  "homepage",
  "blogpage",
  "documents",
  "document_templates",
  "privacy",
  "polls",
  "internal_agenda",
  "enrollments",
  "enrollment_documents",
  "whatsapp",
  "community_stories",
] as const;

export type Resource = (typeof RESOURCES)[number];

export const ACTIONS = [
  "read",
  "read_private_student",
  "read_private_musician",
  "create",
  "update",
  "delete",
  "read_members",
  "view_sensitive",
  "approve",
  "manage_roles",
  "assign_admin",
  "manage_links",
  "publish",
  "close",
  "publish_results",
] as const;
export type Action = (typeof ACTIONS)[number];

export type Permission = `${Resource}:${Action}`;

/** Domínios com formulário genérico. A home tem editor próprio. */
export type CrudResource = Exclude<
  Resource,
  | "portal"
  | "pendencies"
  | "homepage"
  | "blogpage"
  | "study"
  | "games"
  | "games_catalog"
  | "notifications"
  | "documents"
  | "document_templates"
  | "privacy"
  | "polls"
  | "internal_agenda"
  | "enrollments"
  | "enrollment_documents"
  | "associate_registrations"
  | "whatsapp"
  | "community_stories"
>;

export type PeopleReadScope = "none" | "students" | "members";

export const ACTION_LABEL: Record<Action, string> = {
  read: "Ver",
  read_private_student: "Ver privadas (como aluno)",
  read_private_musician: "Ver privadas (como músico)",
  create: "Criar",
  update: "Editar",
  delete: "Excluir",
  read_members: "Ver membros",
  view_sensitive: "Ver dados sensíveis",
  approve: "Aprovar",
  manage_roles: "Gerir papéis",
  assign_admin: "Atribuir administrador",
  manage_links: "Gerir links",
  publish: "Publicar",
  close: "Encerrar",
  publish_results: "Publicar resultados",
};

const FULL_CRUD: Action[] = ["read", "create", "update", "delete"];

const ROLE_ACTIONS: Record<Role, Partial<Record<Resource, Action[]>>> = {
  public: {
    portal: ["read"],
  },
  amigos: {
    portal: ["read"],
    pendencies: ["read"],
    study: ["read"],
    games: ["read"],
    songs: ["read"],
    associates: ["read"],
  },
  aluno: {
    portal: ["read"],
    pendencies: ["read"],
    study: ["read"],
    games: ["read"],
    songs: ["read", "read_private_student"],
    instruments: ["read"],
    people: ["read"],
    associates: ["read"],
  },
  musico: {
    portal: ["read"],
    pendencies: ["read"],
    study: ["read"],
    games: ["read"],
    songs: ["read", "read_private_musician"],
    patrimony: ["read"],
    instruments: ["read"],
    people: ["read", "read_members"],
    associates: ["read"],
  },
  socio: {
    portal: ["read"],
    pendencies: ["read"],
    study: ["read"],
    games: ["read"],
    songs: ["read"],
    associates: ["read"],
  },
  secretario: {
    portal: ["read"],
    pendencies: ["read"],
    associates: ["read", "update", "delete", "manage_links"],
    associate_registrations: FULL_CRUD,
    board: FULL_CRUD,
    people: ["read", "create", "update", "read_members", "view_sensitive"],
    users: ["read", "create", "update", "approve"],
    notifications: ["read", "create"],
    media: ["read"],
    instruments: ["read"],
    documents: FULL_CRUD,
    document_templates: [...FULL_CRUD, "publish"],
    privacy: FULL_CRUD,
    polls: [...FULL_CRUD, "close", "publish_results"],
    internal_agenda: FULL_CRUD,
    enrollments: FULL_CRUD,
    enrollment_documents: FULL_CRUD,
    whatsapp: ["read", "create"],
    community_stories: ["read", "update", "approve", "publish"],
  },
  maestro: {
    portal: ["read"],
    pendencies: ["read"],
    study: ["read"],
    games: ["read", "update"],
    games_catalog: ["read"],
    media: FULL_CRUD,
    songs: FULL_CRUD,
    patrimony: FULL_CRUD,
    instruments: FULL_CRUD,
    people: ["read", "create", "update", "delete", "read_members", "view_sensitive"],
    associates: ["read", "update", "delete", "manage_links"],
    associate_registrations: FULL_CRUD,
    board: FULL_CRUD,
    users: [...FULL_CRUD, "approve"],
    documents: FULL_CRUD,
    document_templates: [...FULL_CRUD, "publish"],
    privacy: FULL_CRUD,
    internal_agenda: ["read", "update"],
    community_stories: ["read", "update", "approve", "publish"],
  },
  /**
   * Matriz de referência. Em runtime o administrador bypassa qualquer checagem
   * (`can` / `AccessPolicy.isAdmin`) e a API grava o catálogo completo no papel.
   */
  admin: {
    portal: ["read"],
    pendencies: ["read"],
    study: ["read"],
    games: ["read", "update"],
    games_catalog: ["read"],
    media: FULL_CRUD,
    songs: [...FULL_CRUD, "read_private_student", "read_private_musician"],
    patrimony: FULL_CRUD,
    instruments: FULL_CRUD,
    people: ["read", "read_members", "view_sensitive"],
    associates: ["read", "update", "delete", "manage_links"],
    associate_registrations: FULL_CRUD,
    board: FULL_CRUD,
    users: [...FULL_CRUD, "approve"],
    notifications: ["read", "create"],
    homepage: ["read", "update"],
    blogpage: ["read", "update"],
    documents: FULL_CRUD,
    document_templates: [...FULL_CRUD, "publish"],
    privacy: FULL_CRUD,
    polls: [...FULL_CRUD, "close", "publish_results"],
    internal_agenda: FULL_CRUD,
    enrollments: FULL_CRUD,
    enrollment_documents: FULL_CRUD,
    whatsapp: ["read", "create"],
  },
};

export function permissionKeysForRole(role: string): string[] {
  const grants = ROLE_ACTIONS[role as Role];
  if (!grants) return [];
  return Object.entries(grants).flatMap(([resource, actions]) =>
    (actions ?? []).map((action) => `${resource}:${action}`),
  );
}

function roleMatrixAllows(roles: AccessRoles, resource: Resource, action: Action): boolean {
  return roles.some((role) => {
    const grants = ROLE_ACTIONS[role as Role];
    return grants?.[resource]?.includes(action) ?? false;
  });
}

/** Administrador pode tudo — telas, CRUDs e ações especiais — independentemente da lista. */
export function can(
  roles: AccessRoles,
  resource: Resource,
  action: Action,
  permissions?: readonly string[] | null,
): boolean {
  if (hasRole(roles, "admin")) return true;
  const key = `${resource}:${action}` as Permission;
  if (permissions != null) {
    if (permissions.includes(key)) return true;
    // Recurso novo: matriz local até a API devolver as chaves (ex.: migração V32 pendente).
    if (
      resource === "pendencies" ||
      resource === "documents" ||
      resource === "document_templates" ||
      resource === "privacy" ||
      resource === "enrollments" ||
      resource === "enrollment_documents" ||
      resource === "whatsapp" ||
      resource === "community_stories"
    ) {
      return roleMatrixAllows(roles, resource, action);
    }
    return false;
  }
  return roleMatrixAllows(roles, resource, action);
}

export function peopleReadScope(roles: AccessRoles, permissions?: readonly string[] | null): PeopleReadScope {
  if (permissions != null || hasRole(roles, "admin")) {
    if (hasRole(roles, "admin") || permissions?.includes("people:read_members")) return "members";
    if (permissions?.includes("people:read")) return "students";
    if (permissions == null) {
      return roles.some((role) => role === "musico" || isPrivilegedRole(role)) ? "members" : "none";
    }
    return "none";
  }
  if (roles.some((role) => role === "musico" || isPrivilegedRole(role))) return "members";
  if (hasRole(roles, "aluno")) return "students";
  return "none";
}

export function shouldMaskSensitivePersonData(roles: AccessRoles, permissions?: readonly string[] | null): boolean {
  if (hasRole(roles, "admin")) return false;
  if (permissions != null) return !permissions.includes("people:view_sensitive");
  if (roles.some(isPrivilegedRole)) return false;
  return hasRole(roles, "aluno") || hasRole(roles, "musico");
}

export function canAssignRole(actorRoles: AccessRoles): boolean {
  return hasRole(actorRoles, "admin");
}

/**
 * Administrador pode editar agenda, documentos e enquetes independentemente do status.
 * Não amplia RBAC de outros papéis (secretário/maestro seguem bloqueios por status).
 */
export function adminOverridesCatalogStatus(roles: AccessRoles): boolean {
  return hasRole(roles, "admin");
}
