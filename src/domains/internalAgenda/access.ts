import { can, type Action } from "@/core/auth/permissions";
import type { AccessRoles } from "@/core/auth/roles";

export function canAccessInternalAgendaModule(
  roles: AccessRoles,
  permissions?: readonly string[] | null,
): boolean {
  return can(roles, "internal_agenda", "read", permissions);
}

export function canCreateInternalAgendaItem(
  roles: AccessRoles,
  permissions?: readonly string[] | null,
): boolean {
  return can(roles, "internal_agenda", "create", permissions);
}

export function canUpdateInternalAgendaItem(
  roles: AccessRoles,
  permissions?: readonly string[] | null,
): boolean {
  return can(roles, "internal_agenda", "update", permissions);
}

export function canDeleteInternalAgendaItem(
  roles: AccessRoles,
  permissions?: readonly string[] | null,
): boolean {
  return can(roles, "internal_agenda", "delete", permissions);
}

export function canInternalAgendaAction(
  action: Action,
  roles: AccessRoles,
  permissions?: readonly string[] | null,
): boolean {
  return can(roles, "internal_agenda", action, permissions);
}