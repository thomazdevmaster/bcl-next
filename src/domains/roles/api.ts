import { apiFetch } from "@/lib/api";

import type {
  RoleAccount,
  RoleRecord,
  RoleSavePayload,
  RolesCatalogGroup,
} from "./types";

export function fetchRolesCatalog(): Promise<RolesCatalogGroup[]> {
  return apiFetch<RolesCatalogGroup[]>("/roles/catalog");
}

export function listRoles(): Promise<RoleRecord[]> {
  return apiFetch<RoleRecord[]>("/roles");
}

/** Papéis atribuíveis a contas (mais permissivo que `listRoles`, só exige aprovar usuários). */
export function listRoleOptions(): Promise<Array<{ code: string; name: string }>> {
  return apiFetch<Array<{ code: string; name: string }>>("/users/role-options");
}

export function listRoleAccounts(): Promise<RoleAccount[]> {
  return apiFetch<RoleAccount[]>("/users");
}

export function createRole(payload: RoleSavePayload): Promise<RoleRecord> {
  return apiFetch<RoleRecord>("/roles", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateRole(
  roleId: string,
  payload: RoleSavePayload,
): Promise<RoleRecord> {
  return apiFetch<RoleRecord>(`/roles/${roleId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteRole(roleId: string): Promise<void> {
  return apiFetch<void>(`/roles/${roleId}`, { method: "DELETE" });
}

export function addRoleUser(
  roleId: string,
  userId: string,
): Promise<RoleRecord> {
  return apiFetch<RoleRecord>(`/roles/${roleId}/users`, {
    method: "POST",
    body: JSON.stringify({ userId }),
  });
}

export function removeRoleUser(
  roleId: string,
  userId: string,
): Promise<RoleRecord> {
  return apiFetch<RoleRecord>(`/roles/${roleId}/users/${userId}`, {
    method: "DELETE",
  });
}
