import { redirect } from "next/navigation";

/** Cadastro de pessoas unificado em Associados. */
export default function PessoasLegacyRedirectPage() {
  redirect("/gestao/associados");
}