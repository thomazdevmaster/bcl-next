export const ROLES = [
  'public',
  'amigos',
  'aluno',
  'musico',
  'socio',
  'secretario',
  'maestro',
  'admin',
] as const;

export type Role = (typeof ROLES)[number];

export const ROLE_LABEL: Record<Role, string> = {
  public: 'Público',
  amigos: 'Amigos',
  aluno: 'Aluno',
  musico: 'Músico',
  socio: 'Sócio',
  secretario: 'Secretário',
  maestro: 'Maestro',
  admin: 'Administrador',
};

export const AUTHENTICATED_ROLES = [
  'amigos',
  'aluno',
  'musico',
  'socio',
  'secretario',
  'maestro',
  'admin',
] as const;
export type AuthenticatedRole = (typeof AUTHENTICATED_ROLES)[number];
export type AccessRoles = readonly string[];

export const PUBLIC_ROLES: AccessRoles = ['public'];

export function isRole(value: unknown): value is Role {
  return typeof value === 'string' && (ROLES as readonly string[]).includes(value);
}

export function isPrivilegedRole(role: string): boolean {
  return role === 'admin' || role === 'maestro';
}

export function hasRole(roles: AccessRoles, role: string): boolean {
  return roles.includes(role);
}

/** Sessão com pelo menos um perfil além de visitante público. */
export function hasAuthenticatedRole(roles: AccessRoles): boolean {
  return roles.some((role) =>
    (AUTHENTICATED_ROLES as readonly string[]).includes(role),
  );
}

export function roleLabels(roles: AccessRoles): string {
  return roles.map((role) => ROLE_LABEL[role as Role] ?? role).join(', ');
}
