"use client";

import { useEffect, useState } from "react";

import { MusicLoader } from "@/components/MusicLoader";
import { EntityDialog } from "@/components/shared/EntityDialog";
import {
  formatDocumentActor,
  formatDocumentDateTime,
  documentTextOrPlaceholder,
} from "@/domains/documents/documentFormat";
import {
  downloadBlob,
  fetchDocumentFile,
  type DocumentFileKind,
} from "@/domains/documents/documentFile";
import type { DocumentRecord } from "@/domains/documents/types";
import { userFacingError } from "@/lib/userMessages";

function DocumentViewerMetadata({ record }: { record: DocumentRecord }) {
  return (
    <section
      className="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 text-sm"
      aria-label="Informações do documento"
    >
      <dl className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0">
          <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
            Enviado por
          </dt>
          <dd className="mt-1 break-words font-medium text-[var(--foreground)]">
            {formatDocumentActor(record.createdBy)}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
            Data do envio
          </dt>
          <dd className="mt-1 font-medium text-[var(--foreground)]">
            {formatDocumentDateTime(record.createdAt)}
          </dd>
        </div>
      </dl>
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
          Descrição
        </h3>
        <p className="mt-1 whitespace-pre-wrap break-words text-[var(--foreground)]">
          {documentTextOrPlaceholder(record.description)}
        </p>
      </div>
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
          Observações
        </h3>
        <p className="mt-1 whitespace-pre-wrap break-words text-[var(--foreground)]">
          {documentTextOrPlaceholder(record.notes)}
        </p>
      </div>
    </section>
  );
}

export function DocumentViewerDialog({
  record,
  onClose,
}: {
  record: DocumentRecord | null;
  onClose: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [kind, setKind] = useState<DocumentFileKind | null>(null);
  const [filename, setFilename] = useState("");
  const [blob, setBlob] = useState<Blob | null>(null);

  useEffect(() => {
    if (!record?.hasFile) return;
    let active = true;
    setLoading(true);
    setError(null);
    setPreviewUrl(null);
    setKind(null);
    setBlob(null);
    void fetchDocumentFile(record)
      .then((file) => {
        if (!active) return;
        setFilename(file.filename);
        setKind(file.kind);
        setBlob(file.blob);
        if (file.kind === "pdf" || file.kind === "image") {
          setPreviewUrl(URL.createObjectURL(file.blob));
        }
      })
      .catch((caught) => {
        if (!active) return;
        setError(
          userFacingError(caught, "Não foi possível carregar o arquivo."),
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [record]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const onDownload = () => {
    if (blob && filename) downloadBlob(blob, filename);
  };

  const subtitle = [
    record?.categoryName,
    filename || record?.originalFilename,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <EntityDialog
      open={Boolean(record)}
      title={record?.title ?? "Visualizar documento"}
      description={subtitle || undefined}
      placement="viewport-85"
      confirmBeforeClose={false}
      onClose={onClose}
    >
      <div className="flex min-h-0 flex-1 flex-col gap-4 px-4 pb-6 pt-2 sm:px-6">
        {record ? <DocumentViewerMetadata record={record} /> : null}
        {loading ? <MusicLoader label="Carregando visualização…" /> : null}
        {error ? (
          <p className="text-sm text-[var(--destructive)]" role="alert">
            {error}
          </p>
        ) : null}
        {!loading && !error && kind === "pdf" && previewUrl ? (
          <iframe
            title={`Visualização de ${record?.title ?? "documento"}`}
            src={previewUrl}
            className="min-h-0 w-full flex-1 rounded-xl border border-[var(--border)] bg-white"
          />
        ) : null}
        {!loading && !error && kind === "image" && previewUrl ? (
          <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto rounded-xl border border-[var(--border)] bg-[var(--card)] p-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt={record?.title ?? "Documento"}
              className="max-h-full max-w-full object-contain"
            />
          </div>
        ) : null}
        {!loading && !error && kind === "other" ? (
          <p className="text-sm text-[var(--muted)]" role="status">
            A visualização embutida está disponível para PDF e imagens. Use{" "}
            <strong>Baixar arquivo</strong> abaixo para abrir este formato.
          </p>
        ) : null}
        {blob ? (
          <div className="flex justify-end">
            <button
              type="button"
              className="btn-outline-primary min-h-11 px-4"
              onClick={onDownload}
            >
              Baixar arquivo
            </button>
          </div>
        ) : null}
      </div>
    </EntityDialog>
  );
}