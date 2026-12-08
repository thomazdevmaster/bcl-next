"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { DocumentViewerDialog } from "@/components/domain/documents/DocumentViewerDialog";
import { MusicLoader } from "@/components/MusicLoader";
import { useAuth } from "@/contexts/AuthContext";
import { getDocument } from "@/domains/documents/api";
import type { DocumentRecord } from "@/domains/documents/types";
import { consumeDocumentReturnPath } from "@/lib/documentReturnPath";
import { navigateBackOr } from "@/lib/navigateBack";
import { userFacingError } from "@/lib/userMessages";

export default function DocumentoCompartilhadoPage() {
  const params = useParams();
  const router = useRouter();
  const { isHydrated, isLoggedIn } = useAuth();
  const [record, setRecord] = useState<DocumentRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const rawId = params?.id;
  const id =
    typeof rawId === "string" && /^\d+$/.test(rawId) ? Number(rawId) : null;

  const closeViewer = () =>
    navigateBackOr(router, consumeDocumentReturnPath("/minhas-pendencias"), {
      replaceFallback: true,
    });

  useEffect(() => {
    if (!isHydrated) return;
    if (!isLoggedIn) {
      setLoading(false);
      setError("Faça login para abrir este arquivo.");
      return;
    }
    if (id == null) {
      setLoading(false);
      setError("Documento inválido.");
      return;
    }
    let active = true;
    setLoading(true);
    setError(null);
    void getDocument(id)
      .then((document) => {
        if (!active) return;
        setRecord(document);
      })
      .catch((caught) => {
        if (!active) return;
        setError(
          userFacingError(caught, "Não foi possível abrir o documento."),
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, isHydrated, isLoggedIn]);

  if (!isHydrated || loading) {
    return (
      <main className="mx-auto flex min-h-[50dvh] max-w-3xl items-center justify-center p-6">
        <MusicLoader label="Carregando documento…" />
      </main>
    );
  }

  if (error) {
    return (
      <main className="mx-auto max-w-3xl p-6">
        <p className="text-[var(--destructive)]" role="alert">
          {error}
        </p>
        <button
          type="button"
          className="btn-outline-primary mt-4 min-h-11 px-4"
          onClick={closeViewer}
        >
          Voltar
        </button>
      </main>
    );
  }

  return (
    <DocumentViewerDialog
      record={record}
      onClose={closeViewer}
      onRecordChange={setRecord}
    />
  );
}