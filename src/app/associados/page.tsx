"use client";

import Link from "next/link";

import { AssociadosPublicList } from "@/components/public/AssociadosPublicList";
import { PortalPageHeader } from "@/components/public/PortalPageHeader";

/** Rota legada; o atalho principal fica em Sobre (modal). */
export default function AssociadosPublicPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:py-10 md:py-12">
      <PortalPageHeader
        title="Associados"
        description="Associados ativos da Banda Carmelitana Luminarense."
        actions={
          <Link
            href="/sobre"
            className="btn-outline-primary inline-flex min-h-11 items-center gap-1 px-4 text-sm"
          >
            <span className="material-icons text-lg" aria-hidden>
              info
            </span>
            Sobre a banda
          </Link>
        }
      />
      <AssociadosPublicList className="mt-10" />
    </div>
  );
}