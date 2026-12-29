import type { Metadata } from "next";

import { TransparencyDocumentList } from "@/components/public/TransparencyDocumentList";
import { buildShareMetadataForPage } from "@/lib/shareMetadata.server";

export async function generateMetadata(): Promise<Metadata> {
  return buildShareMetadataForPage({
    title: "Transparência",
    description:
      "Documentos públicos da Banda Carmelitana Luminarense: estatuto, prestação de contas, certidões e demais publicações institucionais.",
    path: "/transparencia",
  });
}

export default function TransparenciaPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
        Portal público
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Transparência</h1>
      <div className="mt-8">
        <TransparencyDocumentList />
      </div>
    </div>
  );
}