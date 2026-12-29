import type { Metadata } from "next";
import Link from "next/link";

import { PublicPrivacyRequestForm } from "@/components/public/PublicPrivacyRequestForm";
import { buildShareMetadataForPage } from "@/lib/shareMetadata.server";

export async function generateMetadata(): Promise<Metadata> {
  return buildShareMetadataForPage({
    title: "Direitos LGPD",
    path: "/privacidade/solicitacoes",
  });
}

export default function PrivacidadeSolicitacoesPage() {
  return (
    <div className="px-4 py-10">
      <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
        Titulares de dados
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">
        Exercer direitos LGPD
      </h1>
      <p className="mx-auto mt-3 max-w-xl text-[var(--muted)]">
        Use este formulário para pedidos de acesso, correção, eliminação e demais
        direitos previstos na Lei 13.709/2018, inclusive sobre conversas do
        WhatsApp institucional (informe o telefone usado). Consulte também a{" "}
        <Link href="/privacidade" className="font-medium text-[var(--color-brand-strong)]">
          Política de Privacidade
        </Link>
        .
      </p>
      <div className="mt-8">
        <PublicPrivacyRequestForm />
      </div>
    </div>
  );
}