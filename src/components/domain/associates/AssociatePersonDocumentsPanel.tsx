"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { MusicLoader } from "@/components/MusicLoader";
import { DocumentViewerDialog } from "@/components/domain/documents/DocumentViewerDialog";
import { useAuth } from "@/contexts/AuthContext";
import { can } from "@/core/auth/permissions";
import {
  listAssociatePersonDocuments,
  uploadAssociatePersonDocument,
  type AssociatePersonDocument,
} from "@/domains/associates/personDocumentsApi";
import { DOCUMENT_STATUS_LABEL } from "@/domains/documents/types";
import { userFacingError } from "@/lib/userMessages";

type Props = {
  associateId: number;
  associateLabel: string;
  readOnly?: boolean;
};

function formatDate(value: string): string {
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(value));
  } catch {
    return value;
  }
}

export function AssociatePersonDocumentsPanel({
  associateId,
  associateLabel,
  readOnly = false,
}: Props) {
  const { roles, permissions } = useAuth();
  const canUpload =
    !readOnly &&
    can(roles, "associates", "update", permissions) &&
    can(roles, "documents", "create", permissions);

  const [rows, setRows] = useState<AssociatePersonDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [viewing, setViewing] = useState<AssociatePersonDocument | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setRows(await listAssociatePersonDocuments(associateId));
    } catch (caught) {
      setError(
        userFacingError(caught, "Não foi possível carregar os documentos."),
      );
    } finally {
      setLoading(false);
    }
  }, [associateId]);

  useEffect(() => {
    void load();
  }, [load]);

  const onFileChange = async (file: File | undefined) => {
    if (!file || !canUpload) return;
    setUploading(true);
    setError(null);
    try {
      await uploadAssociatePersonDocument(associateId, file);
      await load();
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível enviar o arquivo."));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="flex max-h-[min(70vh,560px)] flex-col gap-4 overflow-y-auto px-1 py-2">
      <p className="text-sm text-[var(--muted)]">
        Documentos vinculados a{" "}
        <strong className="font-semibold text-[var(--foreground)]">
          {associateLabel}
        </strong>
        , incluindo os gerados na matrícula e anexos pessoais.
      </p>

      {canUpload ? (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <input
            ref={fileRef}
            type="file"
            accept=".pdf,.png,.jpg,.jpeg,.webp"
            className="sr-only"
            id={`associate-doc-upload-${associateId}`}
            disabled={uploading}
            onChange={(event) => void onFileChange(event.target.files?.[0])}
          />
          <label
            htmlFor={`associate-doc-upload-${associateId}`}
            className={`btn-primary inline-flex min-h-11 cursor-pointer items-center justify-center px-4 text-center ${uploading ? "pointer-events-none opacity-60" : ""}`}
          >
            {uploading ? "Enviando…" : "Enviar documento pessoal"}
          </label>
          <span className="text-xs text-[var(--muted)]">
            PDF ou imagem · categoria Documentos pessoais
          </span>
        </div>
      ) : null}

      {error ? (
        <p className="text-sm text-[var(--destructive)]" role="alert">
          {error}
        </p>
      ) : null}

      {loading ? (
        <div className="flex justify-center py-8">
          <MusicLoader />
        </div>
      ) : rows.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[var(--border)] px-4 py-8 text-center text-sm text-[var(--muted)]">
          Nenhum documento vinculado a esta pessoa ainda.
        </p>
      ) : (
        <ul className="divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--card)]">
          {rows.map((row) => (
            <li
              key={row.id}
              className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="font-medium text-[var(--foreground)]">
                  {row.title}
                </p>
                <p className="mt-0.5 text-xs text-[var(--muted)]">
                  {row.categoryName ?? "Sem categoria"} ·{" "}
                  {DOCUMENT_STATUS_LABEL[row.status] ?? row.status} ·{" "}
                  {formatDate(row.updatedAt)}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {row.linkedToEnrollment ? (
                    <span className="inline-flex rounded-full bg-[var(--color-brand-soft)] px-2 py-0.5 text-xs font-medium text-[var(--color-brand-strong)]">
                      Matrícula
                    </span>
                  ) : null}
                  {row.personalCategory ? (
                    <span className="inline-flex rounded-full bg-[var(--muted)]/15 px-2 py-0.5 text-xs font-medium text-[var(--foreground)]">
                      Pessoal
                    </span>
                  ) : null}
                </div>
              </div>
              <button
                type="button"
                className="btn-outline-primary min-h-11 shrink-0 px-4 text-sm font-semibold"
                disabled={!row.hasFile}
                onClick={() => setViewing(row)}
              >
                Visualizar
              </button>
            </li>
          ))}
        </ul>
      )}

      {viewing ? (
        <DocumentViewerDialog
          record={viewing}
          onClose={() => setViewing(null)}
        />
      ) : null}
    </div>
  );
}