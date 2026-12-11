"use client";

import { useEffect, useRef, useState } from "react";

import { MusicLoader } from "@/components/MusicLoader";
import { EntityDialog } from "@/components/shared/EntityDialog";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import { useAuth } from "@/contexts/AuthContext";
import { can } from "@/core/auth/permissions";
import {
  confirmDocumentAttendance,
  confirmDocumentAwareness,
  getDocument,
} from "@/domains/documents/api";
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
import {
  DOCUMENT_PREVIEW_FRAME_CLASS,
  documentPdfPreviewSrc,
  supportsEmbeddedPdfPreview,
} from "@/domains/documents/documentPreview";
import type { DocumentRecord } from "@/domains/documents/types";
import { notifyPendenciesChanged } from "@/domains/pendencies/types";
import { userFacingError } from "@/lib/userMessages";

import { DocumentRecipientsPanel } from "./DocumentRecipientsPanel";

function DocumentViewerMetadata({
  record,
  defaultOpen,
}: {
  record: DocumentRecord;
  defaultOpen: boolean;
}) {
  return (
    <details
      className="rounded-xl border border-[var(--border)] bg-[var(--card)] text-sm"
      open={defaultOpen}
    >
      <summary className="cursor-pointer list-none px-4 py-3 font-semibold text-[var(--foreground)] marker:content-none [&::-webkit-details-marker]:hidden">
        <span className="inline-flex min-h-11 items-center gap-2">
          <span className="material-icons text-lg text-[var(--muted)]" aria-hidden>
            info
          </span>
          Informações do documento
        </span>
      </summary>
      <section className="space-y-4 border-t border-[var(--border)] p-4" aria-label="Informações do documento">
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
            {formatDocumentDateTime(record.publishedAt ?? record.createdAt)}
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
    </details>
  );
}

function DocumentFilePreview({
  kind,
  previewUrl,
  title,
  onOpenPreview,
}: {
  kind: DocumentFileKind;
  previewUrl: string;
  title: string;
  onOpenPreview: () => void;
}) {
  if (kind === "pdf" && !supportsEmbeddedPdfPreview()) {
    return (
      <section
        className={`${DOCUMENT_PREVIEW_FRAME_CLASS} flex flex-col items-center justify-center gap-4 p-6 text-center`}
        aria-label={`Prévia de ${title}`}
      >
        <span
          className="material-icons text-5xl text-[var(--muted)]"
          aria-hidden
        >
          picture_as_pdf
        </span>
        <p className="text-sm text-[var(--muted)]">
          No celular, abra o PDF no leitor do aparelho para ler com mais
          conforto.
        </p>
        <button
          type="button"
          className="btn-primary min-h-11 w-full max-w-xs px-4"
          onClick={onOpenPreview}
        >
          Ver documento
        </button>
      </section>
    );
  }
  if (kind === "pdf") {
    return (
      <iframe
        title={`Visualização de ${title}`}
        src={documentPdfPreviewSrc(previewUrl)}
        className={`${DOCUMENT_PREVIEW_FRAME_CLASS} bg-white`}
      />
    );
  }
  return (
    <div
      className={`${DOCUMENT_PREVIEW_FRAME_CLASS} flex items-center justify-center p-2`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={previewUrl}
        alt={title}
        className="max-h-full max-w-full object-contain"
      />
    </div>
  );
}

function DocumentResponseSection({
  record,
  onRecordChange,
}: {
  record: DocumentRecord;
  onRecordChange?: (next: DocumentRecord) => void;
}) {
  const [awareChecked, setAwareChecked] = useState(false);
  const [attendanceChecked, setAttendanceChecked] = useState(false);
  const [submitting, setSubmitting] = useState<"awareness" | "attendance" | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);

  const showAwareness = Boolean(record.pendingAwareness);
  const showAttendance = Boolean(record.pendingAttendance);

  useEffect(() => {
    setAwareChecked(false);
    setAttendanceChecked(false);
    setError(null);
  }, [record.id, record.pendingAwareness, record.pendingAttendance]);

  if (!showAwareness && !showAttendance) {
    if (record.awarenessIgnored) {
      return (
        <p
          className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 text-sm text-[var(--foreground)]"
          role="status"
        >
          A ciência deste documento foi dispensada pela gestão.
          {record.attendanceConfirmed
            ? " Você já confirmou presença."
            : null}
        </p>
      );
    }
    if (record.aware || record.attendanceConfirmed) {
      return (
        <p className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 text-sm text-[var(--foreground)]" role="status">
          {record.aware ? "Você já declarou ciência deste documento." : null}
          {record.aware && record.attendanceConfirmed ? " " : null}
          {record.attendanceConfirmed
            ? "Você já confirmou presença para este documento."
            : null}
        </p>
      );
    }
    return null;
  }

  const submitAwareness = async () => {
    if (!awareChecked) {
      setError("Marque a declaração para confirmar a ciência.");
      return;
    }
    setSubmitting("awareness");
    setError(null);
    try {
      const updated = await confirmDocumentAwareness(record.id);
      onRecordChange?.(updated);
      notifyPendenciesChanged();
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível registrar a ciência."));
    } finally {
      setSubmitting(null);
    }
  };

  const submitAttendance = async () => {
    if (!attendanceChecked) {
      setError("Marque a confirmação de presença para enviar.");
      return;
    }
    setSubmitting("attendance");
    setError(null);
    try {
      const updated = await confirmDocumentAttendance(record.id);
      onRecordChange?.(updated);
      notifyPendenciesChanged();
    } catch (caught) {
      setError(
        userFacingError(caught, "Não foi possível confirmar a presença."),
      );
    } finally {
      setSubmitting(null);
    }
  };

  return (
    <section
      className="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4"
      aria-label="Confirmações pendentes"
    >
      <h3 className="text-sm font-semibold text-[var(--foreground)]">
        Suas confirmações
      </h3>
      {record.awarenessDeadline ? (
        <p className="text-sm text-[var(--muted)]">
          Prazo: {formatDocumentDateTime(record.awarenessDeadline)}
        </p>
      ) : null}
      {showAwareness ? (
        <div className="space-y-3">
          <IconCheckbox
            checked={awareChecked}
            icon="fact_check"
            label="Declaro que recebi e estou ciente"
            onChange={setAwareChecked}
          />
          <button
            type="button"
            className="btn-primary min-h-11 w-full px-4 sm:w-auto"
            disabled={submitting != null}
            onClick={() => void submitAwareness()}
          >
            {submitting === "awareness" ? "Registrando…" : "Registrar ciência"}
          </button>
        </div>
      ) : null}
      {showAttendance ? (
        <div className="space-y-3">
          <IconCheckbox
            checked={attendanceChecked}
            icon="event_available"
            label="Confirmo minha presença"
            onChange={setAttendanceChecked}
          />
          <button
            type="button"
            className="btn-primary min-h-11 w-full px-4 sm:w-auto"
            disabled={submitting != null}
            onClick={() => void submitAttendance()}
          >
            {submitting === "attendance"
              ? "Registrando…"
              : "Confirmar presença"}
          </button>
        </div>
      ) : null}
      {error ? (
        <p className="text-sm text-[var(--destructive)]" role="alert">
          {error}
        </p>
      ) : null}
    </section>
  );
}

export function DocumentViewerDialog({
  record,
  onClose,
  onRecordChange,
}: {
  record: DocumentRecord | null;
  onClose: () => void;
  onRecordChange?: (next: DocumentRecord) => void;
}) {
  const { roles, permissions } = useAuth();
  const canTrackRecipients = can(roles, "documents", "read", permissions);
  const canManageDocumentAwareness = can(
    roles,
    "documents",
    "update",
    permissions,
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [kind, setKind] = useState<DocumentFileKind | null>(null);
  const [filename, setFilename] = useState("");
  const [blob, setBlob] = useState<Blob | null>(null);
  const [viewerRecord, setViewerRecord] = useState<DocumentRecord | null>(
    record,
  );
  const [dialogOpen, setDialogOpen] = useState(Boolean(record));

  const documentId = record?.id;
  const hasFile = record?.hasFile;
  const onRecordChangeRef = useRef(onRecordChange);

  useEffect(() => {
    onRecordChangeRef.current = onRecordChange;
  }, [onRecordChange]);

  useEffect(() => {
    setViewerRecord(record);
    if (record) setDialogOpen(true);
  }, [record?.id, record]);

  const handleClose = () => {
    setDialogOpen(false);
    onClose();
  };

  useEffect(() => {
    if (!documentId || !hasFile) {
      setLoading(false);
      setError(null);
      setPreviewUrl(null);
      setKind(null);
      setBlob(null);
      setFilename("");
      return;
    }

    let active = true;
    let objectUrl: string | null = null;

    setLoading(true);
    setError(null);
    setPreviewUrl(null);
    setKind(null);
    setBlob(null);
    setFilename("");

    void (async () => {
      try {
        const fresh = await getDocument(documentId);
        if (!active) return;
        setViewerRecord(fresh);
        onRecordChangeRef.current?.(fresh);
        const file = await fetchDocumentFile(fresh);
        if (!active) return;
        setFilename(file.filename);
        setKind(file.kind);
        setBlob(file.blob);
        if (file.kind === "pdf" || file.kind === "image") {
          objectUrl = URL.createObjectURL(file.blob);
          setPreviewUrl(objectUrl);
        }
      } catch (caught) {
        if (!active) return;
        setError(
          userFacingError(caught, "Não foi possível carregar o arquivo."),
        );
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [documentId, hasFile]);

  const onDownload = () => {
    if (blob && filename) downloadBlob(blob, filename);
  };

  const openPreviewInNewTab = () => {
    if (!previewUrl) return;
    const opened = window.open(previewUrl, "_blank", "noopener,noreferrer");
    if (!opened) window.location.assign(previewUrl);
  };

  const activeRecord = viewerRecord ?? record;
  const showFilePreview =
    !loading && !error && previewUrl && (kind === "pdf" || kind === "image");

  const subtitle = [
    record?.categoryName,
    filename || record?.originalFilename,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <EntityDialog
      open={dialogOpen && Boolean(record)}
      title={record?.title ?? "Visualizar documento"}
      description={subtitle || undefined}
      placement="viewport-85"
      confirmBeforeClose={false}
      onClose={handleClose}
    >
      <div className="flex min-h-0 flex-1 flex-col gap-4 px-4 pb-6 pt-2 sm:px-6">
        {loading ? <MusicLoader label="Carregando visualização…" /> : null}
        {error ? (
          <p className="text-sm text-[var(--destructive)]" role="alert">
            {error}
          </p>
        ) : null}
        {showFilePreview && previewUrl && kind ? (
          <DocumentFilePreview
            kind={kind}
            previewUrl={previewUrl}
            title={activeRecord?.title ?? "documento"}
            onOpenPreview={openPreviewInNewTab}
          />
        ) : null}
        {!loading && !error && kind === "other" ? (
          <p className="text-sm text-[var(--muted)]" role="status">
            A visualização embutida está disponível para PDF e imagens. Use{" "}
            <strong>Baixar arquivo</strong> abaixo para abrir este formato.
          </p>
        ) : null}
        {blob ? (
          <div className="flex flex-wrap justify-end gap-2">
            {showFilePreview ? (
              <button
                type="button"
                className="btn-outline-primary min-h-11 px-4"
                onClick={openPreviewInNewTab}
              >
                {kind === "pdf" && !supportsEmbeddedPdfPreview()
                  ? "Ver documento"
                  : "Abrir em nova aba"}
              </button>
            ) : null}
            <button
              type="button"
              className="btn-outline-primary min-h-11 px-4"
              onClick={onDownload}
            >
              Baixar arquivo
            </button>
          </div>
        ) : null}
        {activeRecord ? (
          <DocumentViewerMetadata
            record={activeRecord}
            defaultOpen={!showFilePreview}
          />
        ) : null}
        {activeRecord ? (
          <DocumentResponseSection
            record={activeRecord}
            onRecordChange={(next) => {
              setViewerRecord(next);
              onRecordChange?.(next);
            }}
          />
        ) : null}
        {activeRecord && canTrackRecipients ? (
          <DocumentRecipientsPanel
            record={activeRecord}
            canManageAwareness={canManageDocumentAwareness}
            onRecordChange={(next) => {
              setViewerRecord(next);
              onRecordChange?.(next);
            }}
          />
        ) : null}
      </div>
    </EntityDialog>
  );
}