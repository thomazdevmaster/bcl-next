import type { AppUser } from "@/domains/users/types";
import { safeAppReturnPath } from "@/lib/safeReturnPath";

/** Para onde mandar o usuário logo após login ou cadastro Google. */
export function postLoginRoute(user: AppUser): string {
  if (user.mustChangePassword) return "/alterar-senha";
  if (user.needsProfileCompletion) return "/completar-cadastro";
  return "/";
}

/** Respeita obrigações de conta e, se não houver, o destino `voltar` da URL. */
export function resolvePostLoginDestination(
  user: AppUser,
  returnPath?: string | null,
): string {
  const mandatory = postLoginRoute(user);
  if (mandatory !== "/") return mandatory;
  return safeAppReturnPath(returnPath) ?? "/";
}
