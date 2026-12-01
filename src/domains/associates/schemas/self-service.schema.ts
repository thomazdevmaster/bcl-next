import { z } from "zod";

import { isValidCpf } from "@/domains/people/types";
import { isValidUsername } from "@/domains/users/username";

import { associatePersonalFieldSchema } from "./crud-form.schema";

const validRg = (value: string) => {
  const normalized = value.replace(/[^A-Za-z0-9]/g, "");
  return normalized.length >= 5 && normalized.length <= 14;
};

/** Foto enviada pelo formulário (arquivo no storage) ou vazio. Sem link externo. */
export function isManagedAssociatePhotoUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith("data:image/")) return true;
  try {
    const url = new URL(trimmed, "http://local.invalid");
    return /\/files\/people\//.test(url.pathname);
  } catch {
    return false;
  }
}

export const associateSelfServiceSchema = associatePersonalFieldSchema
  .omit({ notes: true })
  .extend({
    wantsUser: z.boolean(),
    username: z.string(),
    password: z.string(),
    confirmPassword: z.string(),
  })
  .superRefine((values, context) => {
    const cpf = values.cpf.trim();
    if (cpf && !isValidCpf(cpf)) {
      context.addIssue({
        code: "custom",
        path: ["cpf"],
        message: "Informe um CPF válido.",
      });
    }
    const rg = values.rg.trim();
    if (rg && !validRg(rg)) {
      context.addIssue({
        code: "custom",
        path: ["rg"],
        message: "O RG deve ter entre 5 e 14 caracteres.",
      });
    }
    const photoUrl = values.photoUrl.trim();
    if (photoUrl && !isManagedAssociatePhotoUrl(photoUrl)) {
      context.addIssue({
        code: "custom",
        path: ["photoUrl"],
        message: "Envie a foto pelo formulário; links externos não são aceitos.",
      });
    }
    if (values.wantsUser) {
      if (!values.email.trim()) {
        context.addIssue({
          code: "custom",
          path: ["email"],
          message: "Informe um e-mail para criar o acesso ao portal.",
        });
      }
      const username = values.username.trim();
      if (username && !isValidUsername(username)) {
        context.addIssue({
          code: "custom",
          path: ["username"],
          message:
            "Use de 3 a 60 caracteres: letras minúsculas, números, ponto, hífen ou _.",
        });
      }
      const password = values.password;
      const confirm = values.confirmPassword;
      if (password || confirm) {
        if (password.length < 8) {
          context.addIssue({
            code: "custom",
            path: ["password"],
            message: "A senha precisa ter pelo menos 8 caracteres.",
          });
        }
        if (password !== confirm) {
          context.addIssue({
            code: "custom",
            path: ["confirmPassword"],
            message: "A confirmação não confere com a senha.",
          });
        }
      }
    }
  });

export type AssociateSelfServiceValues = z.infer<typeof associateSelfServiceSchema>;
