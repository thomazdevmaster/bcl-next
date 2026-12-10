import { Suspense } from "react";

import { InternalAgendaItemWorkspace } from "@/components/domain/internalAgenda/InternalAgendaItemWorkspace";
import { MusicLoader } from "@/components/MusicLoader";

export default async function InternalAgendaItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const itemId = Number(id);
  if (!Number.isFinite(itemId) || itemId <= 0) {
    return (
      <p className="p-6 text-sm text-[var(--danger)]" role="alert">
        Item inválido.
      </p>
    );
  }
  return (
    <Suspense fallback={<MusicLoader label="Carregando item…" />}>
      <InternalAgendaItemWorkspace itemId={itemId} />
    </Suspense>
  );
}