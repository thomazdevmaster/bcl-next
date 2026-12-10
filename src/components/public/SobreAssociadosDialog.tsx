"use client";

import { useEffect, useState } from "react";

import { EntityDialog } from "@/components/shared/EntityDialog";
import { AssociadosPublicList } from "@/components/public/AssociadosPublicList";

type Props = {
  /** Abre o diálogo ao montar (ex.: link antigo `/associados`). */
  initialOpen?: boolean;
};

export function SobreAssociadosDialog({ initialOpen = false }: Props) {
  const [open, setOpen] = useState(initialOpen);

  useEffect(() => {
    if (initialOpen) setOpen(true);
  }, [initialOpen]);

  return (
    <>
      <button
        type="button"
        className="btn-outline-primary inline-flex min-h-11 items-center justify-center gap-2 px-5"
        onClick={() => setOpen(true)}
      >
        <span className="material-icons text-lg" aria-hidden>
          badge
        </span>
        Associados
      </button>
      <EntityDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Associados"
        description="Associados ativos da Banda Carmelitana Luminarense."
        size="xl"
      >
        <AssociadosPublicList className="max-h-[min(70dvh,36rem)] overflow-y-auto pr-1" />
      </EntityDialog>
    </>
  );
}