import { z } from "zod";

import { AUTHENTICATED_ROLES } from "@/core/auth/roles";

export function createPermissionsSchema(allowedRoleCodes: readonly string[]) {
  const allowed = new Set(allowedRoleCodes);
  return z.object({
    roles: z.array(z.string()).superRefine((roles, context) => {
      if (roles.some((role) => !allowed.has(role))) {
        context.addIssue({
          code: "custom",
          message: "Selecione apenas papéis disponíveis.",
        });
      }
      if (new Set(roles).size !== roles.length) {
        context.addIssue({
          code: "custom",
          message: "Remova papéis duplicados.",
        });
      }
    }),
  });
}

/** Fallback com todos os papéis autenticados conhecidos (inclui sócio e secretário). */
export const permissionsSchema = createPermissionsSchema(AUTHENTICATED_ROLES);

export type PermissionsFormValues = z.infer<typeof permissionsSchema>;
