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
  declineDocumentAwareness,
  getDocument,
} from "@/domains/documents/api";
import {
  canSubmitDocumentAwarenessChoice,
  DOCUMENT_AWARENESS_READ_SECONDS,
} from "@/domains/documents/documentAwarenessReadDelay";
import { viewerHasPersonalDocumentResponse } from "@/domains/documents/documentViewerPersonalResponse";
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

import { DocumentPdfCanvasPreview } from "./DocumentPdfCanvasPreview";
import { DocumentRecipientsPanel } from "./DocumentRecipientsPanel";
import { DocumentVersionHistoryPanel } from "./DocumentVersionHistoryPanel";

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
  blob,
  onOpenPreview,
}: {
  kind: DocumentFileKind;
  previewUrl: string;
  title: string;
  blob: Blob | null;
  onOpenPreview: () => void;
}) {
  if (kind === "pdf" && blob && !supportsEmbeddedPdfPreview()) {
    return (
      <DocumentPdfCanvasPreview
        blob={blob}
        title={title}
        onOpenExternal={onOpenPreview}
      />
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
  const [awarenessChoice, setAwarenessChoice] = useState<
    "accept" | "decline" | null
  >(null);
  const [declineJustification, setDeclineJustification] = useState("");
  const [readSecondsLeft, setReadSecondsLeft] = useState(
    DOCUMENT_AWARENESS_READ_SECONDS,
  );
  const [readTimerDone, setReadTimerDone] = useState(false);
  const [attendanceChecked, setAttendanceChecked] = useState(false);
  const [submitting, setSubmitting] = useState<"awareness" | "attendance" | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);

  const showAwareness = Boolean(record.pendingAwareness);
  const showAttendance = Boolean(record.pendingAttendance);
  const hasPersonalResponse = viewerHasPersonalDocumentResponse(record);

  useEffect(() => {
    setAwareChecked(false);
    setAwarenessChoice(null);
    setDeclineJustification("");
    setReadSecondsLeft(DOCUMENT_AWARENESS_READ_SECONDS);
    setReadTimerDone(!showAwareness);
    setAttendanceChecked(false);
    setError(null);
  }, [record.id, record.pendingAwareness, record.pendingAttendance]);

  useEffect(() => {
    if (!showAwareness || readTimerDone) {
      return;
    }
    setReadSecondsLeft(DOCUMENT_AWARENESS_READ_SECONDS);
    const tick = window.setInterval(() => {
      setReadSecondsLeft((left) => {
        if (left <= 1) {
          window.clearInterval(tick);
          setReadTimerDone(true);
          return 0;
        }
        return left - 1;
      });
    }, 1000);
    return () => window.clearInterval(tick);
  }, [record.id, showAwareness, readTimerDone]);

  if (!hasPersonalResponse) {
    return null;
  }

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
    if (
      record.aware ||
      record.awarenessDeclined === true ||
      record.attendanceConfirmed
    ) {
      return (
        <p className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 text-sm text-[var(--foreground)]" role="status">
          {record.aware ? "Você já declarou ciência deste documento." : null}
          {record.aware &&
          (record.attendanceConfirmed || record.awarenessDeclined === true)
            ? " "
            : null}
          {record.awarenessDeclined === true
            ? "Você registrou que não concorda com este documento. A gestão foi notificada."
            : null}
          {(record.aware || record.awarenessDeclined === true) &&
          record.attendanceConfirmed
            ? " "
            : null}
          {record.attendanceConfirmed
            ? "Você já confirmou presença para este documento."
            : null}
        </p>
      );
    }
    return null;
  }

  const awarenessCanSubmit = canSubmitDocumentAwarenessChoice(
    awarenessChoice,
    awareChecked,
    declineJustification,
  );

  const submitAwareness = async () => {
    if (!awarenessCanSubmit || !awarenessChoice) {
      setError("Escolha aceitar ou não concordar e preencha o que for necessário.");
      return;
    }
    setSubmitting("awareness");
    setError(null);
    try {
      const updated =
        awarenessChoice === "accept"
          ? await confirmDocumentAwareness(record.id)
          : await declineDocumentAwareness(
              record.id,
              declineJustification.trim(),
            );
      onRecordChange?.(updated);
      notifyPendenciesChanged();
    } catch (caught) {
      setError(
        userFacingError(
          caught,
          awarenessChoice === "accept"
            ? "Não foi possível registrar a ciência."
            : "Não foi possível registrar sua resposta.",
        ),
      );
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
          {!readTimerDone ? (
            <p className="text-sm text-[var(--muted)]" role="status">
              Leia o documento com atenção. As opções de resposta aparecem em{" "}
              <strong className="text-[var(--foreground)]">
                {readSecondsLeft}s
              </strong>
              .
            </p>
          ) : (
            <div className="space-y-3">
              <IconCheckbox
                checked={awareChecked && awarenessChoice === "accept"}
                icon="fact_check"
                label="Declaro que recebi e estou ciente"
                onChange={(checked) => {
                  if (checked) {
                    setAwarenessChoice("accept");
                    setAwareChecked(true);
                    setDeclineJustification("");
                  } else {
                    setAwareChecked(false);
                    if (awarenessChoice === "accept") {
                      setAwarenessChoice(null);
                    }
                  }
                }}
              />
              <button
                type="button"
                className={`btn-outline-primary min-h-11 w-full px-4 sm:w-auto ${
                  awarenessChoice === "decline"
                    ? "ring-2 ring-[var(--primary)] ring-offset-2 ring-offset-[var(--card)]"
                    : ""
                }`}
                onClick={() => {
                  setAwarenessChoice("decline");
                  setAwareChecked(false);
                }}
              >
                Não concordo
              </button>
              {awarenessChoice === "decline" ? (
                <div className="space-y-2">
                  <label
                    className="block text-sm font-medium text-[var(--foreground)]"
                    htmlFor={`decline-justification-${record.id}`}
                  >
                    Justificativa do não aceite
                  </label>
                  <textarea
                    id={`decline-justification-${record.id}`}
                    className="min-h-[6rem] w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)]"
                    value={declineJustification}
                    maxLength={500}
                    rows={4}
                    aria-describedby={
                      error ? `decline-error-${record.id}` : undefined
                    }
                    aria-invalid={
                      declineJustification.length > 0 &&
                      declineJustification.trim().length < 10
                    }
                    placeholder="Explique por que não concorda com o documento (mínimo 10 caracteres)."
                    onChange={(event) =>
                      setDeclineJustification(event.target.value)
                    }
                  />
                  {declineJustification.trim().length > 0 &&
                  declineJustification.trim().length < 10 ? (
                    <p className="text-sm text-[var(--destructive)]" role="alert">
                      Informe pelo menos 10 caracteres.
                    </p>
                  ) : (
                    <p className="text-xs text-[var(--muted)]">
                      Obrigatória para registrar o não aceite.
                    </p>
                  )}
                </div>
              ) : null}
              <button
                type="button"
                className="btn-primary min-h-11 w-full px-4 sm:w-auto"
                disabled={submitting != null || !awarenessCanSubmit}
                onClick={() => void submitAwareness()}
              >
                {submitting === "awareness" ? "Enviando…" : "Enviar"}
              </button>
            </div>
          )}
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
            blob={blob}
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
          <DocumentResponseSection
            record={activeRecord}
            onRecordChange={(next) => {
              setViewerRecord(next);
              onRecordChange?.(next);
            }}
          />
        ) : null}
        {activeRecord ? (
          <DocumentVersionHistoryPanel
            documentId={activeRecord.id}
            currentVersionCode={activeRecord.currentVersionCode}
          />
        ) : null}
        {activeRecord ? (
          <DocumentViewerMetadata
            record={activeRecord}
            defaultOpen={!showFilePreview}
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