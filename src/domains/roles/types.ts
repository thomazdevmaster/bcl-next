export type RolesCatalogAction = {
  action: string;
  label: string;
};

export type RolesCatalogResource = {
  resource: string;
  label: string;
  hint: string;
  actions: RolesCatalogAction[];
};

export type RolesCatalogGroup = {
  id: string;
  label: string;
  resources: RolesCatalogResource[];
};

export type RoleMember = {
  id: string;
  name: string;
  email: string;
};

export type RoleRecord = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  systemRole: boolean;
  locked: boolean;
  createdBy?: string;
  permissions: string[];
  users: RoleMember[];
};

export type RoleAccount = {
  id: string;
  username: string;
  name: string;
  email?: string | null;
};

export type RoleSavePayload = {
  code: string;
  name: string;
  description: string;
  permissions: string[];
};
