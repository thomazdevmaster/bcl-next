"use client";

import { useEffect, useMemo, useState } from "react";

import { IconSelect } from "@/components/shared/IconSelect";
import { MusicLoader } from "@/components/MusicLoader";
import { apiFetch } from "@/lib/api";
import { userFacingError } from "@/lib/userMessages";

import { AssociatePersonDocumentsPanel } from "./AssociatePersonDocumentsPanel";

type AssociateRow = {
  id: number;
  personId?: number;
  fullName?: string;
};

export function AssociateDocumentsLookupPanel() {
  const [associates, setAssociates] = useState<AssociateRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const rows = await apiFetch<AssociateRow[]>("/associates");
        if (!cancelled) setAssociates(rows);
      } catch (caught) {
        if (!cancelled) {
          setError(
            userFacingError(caught, "Não foi possível carregar associados."),
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const options = useMemo(
    () => [
      { value: "", label: "Selecione o associado…", icon: "person" },
      ...associates.map((row) => ({
        value: String(row.id),
        label: String(row.fullName ?? `#${row.id}`),
        icon: "badge",
      })),
    ],
    [associates],
  );

  const selected = associates.find((row) => String(row.id) === selectedId);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <MusicLoader />
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {error ? (
        <p className="text-sm text-[var(--destructive)]" role="alert">
          {error}
        </p>
      ) : null}
      <IconSelect
        label="Associado"
        value={selectedId}
        options={options}
        onChange={setSelectedId}
      />
      {selected ? (
        <AssociatePersonDocumentsPanel
          associateId={selected.id}
          associateLabel={String(selected.fullName ?? selected.id)}
        />
      ) : (
        <p className="text-sm text-[var(--muted)]">
          Escolha um associado para ver ou enviar documentos. Na lista de
          associados você também pode usar o atalho «Documentos» na linha.
        </p>
      )}
    </div>
  );
}