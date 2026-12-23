import { z } from "zod";

import { isValidUsername } from "@/domains/users/username";

export const associateRegistrationUserStepSchema = z
  .object({
    username: z.string(),
    password: z.string(),
    confirmPassword: z.string(),
    roles: z.array(z.enum(["musico", "aluno", "socio", "amigos"])),
  })
  .superRefine((values, context) => {
    if (values.username.trim() && !isValidUsername(values.username.trim())) {
      context.addIssue({
        code: "custom",
        path: ["username"],
        message:
          "Use de 3 a 60 caracteres: letras minúsculas, números, ponto, hífen ou _.",
      });
    }
    if (!values.password || values.password.length < 8) {
      context.addIssue({
        code: "custom",
        path: ["password"],
        message: "A senha precisa ter pelo menos 8 caracteres.",
      });
    }
    if (!values.confirmPassword) {
      context.addIssue({
        code: "custom",
        path: ["confirmPassword"],
        message: "Confirme a senha inicial.",
      });
    } else if (values.password !== values.confirmPassword) {
      context.addIssue({
        code: "custom",
        path: ["confirmPassword"],
        message: "A confirmação não confere com a senha.",
      });
    }
    if (!values.roles.includes("socio") || !values.roles.includes("amigos")) {
      context.addIssue({
        code: "custom",
        path: ["roles"],
        message: "Este cadastro inclui os papéis sócio e amigos.",
      });
    }
  });