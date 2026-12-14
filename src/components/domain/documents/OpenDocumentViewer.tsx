"use client";

import { useEffect, useState } from "react";

import { getDocument } from "@/domains/documents/api";
import type { DocumentRecord } from "@/domains/documents/types";
import { userFacingError } from "@/lib/userMessages";

import { DocumentViewerDialog } from "./DocumentViewerDialog";

export function OpenDocumentViewer({
  documentId,
  onClose,
}: {
  documentId: number;
  onClose: () => void;
}) {
  const [record, setRecord] = useState<DocumentRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setRecord(null);
    void getDocument(documentId)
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
  }, [documentId]);

  if (loading) return null;

  if (error) {
    return (
      <div
        className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
        role="presentation"
        onClick={onClose}
      >
        <div
          className="max-w-md rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-lg"
          role="alertdialog"
          aria-live="assertive"
          onClick={(event) => event.stopPropagation()}
        >
          <p className="text-sm text-[var(--destructive)]">{error}</p>
          <button
            type="button"
            className="btn-outline-primary mt-4 min-h-11 px-4"
            onClick={onClose}
          >
            Fechar
          </button>
        </div>
      </div>
    );
  }

  return (
    <DocumentViewerDialog
      record={record}
      onClose={onClose}
      onRecordChange={setRecord}
    />
  );
}