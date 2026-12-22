/** Deep links da análise/aprovação de cadastro (módulo Associados, não Usuários). */
export function signupApprovalGestaoPath(
  userId: string | number,
  mode: "view" | "edit" = "view",
): string {
  const modo = mode === "view" ? "ver" : "editar";
  return `/gestao/associados?conta=${encodeURIComponent(String(userId))}&modo=${modo}`;
}