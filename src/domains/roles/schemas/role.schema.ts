import { z } from "zod";

export const roleFormSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(
      /^[a-z][a-z0-9_]{1,31}$/,
      "Use 2 a 32 caracteres: letra minúscula no início, depois letras, números ou _.",
    ),
  name: z.string().trim().min(1, "Informe o nome do papel."),
  description: z.string().trim(),
  permissions: z.array(z.string()),
});

export type RoleFormValues = z.infer<typeof roleFormSchema>;

export const emptyRoleFormValues: RoleFormValues = {
  code: "",
  name: "",
  description: "",
  permissions: [],
};
