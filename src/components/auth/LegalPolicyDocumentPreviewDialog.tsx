"use client";

import { useEffect, useState } from "react";

import { MusicLoader } from "@/components/MusicLoader";
import { DocumentPdfCanvasPreview } from "@/components/domain/documents/DocumentPdfCanvasPreview";
import { DestructiveAlert } from "@/components/shared/DestructiveAlert";
import { EntityDialog } from "@/components/shared/EntityDialog";
import {
  DOCUMENT_PREVIEW_FRAME_CLASS,
  documentPdfPreviewSrc,
  supportsEmbeddedPdfPreview,
} from "@/domains/documents/documentPreview";
import type { DocumentFileKind } from "@/domains/documents/documentFile";
import { downloadBlob } from "@/domains/documents/documentFile";
import { loadLegalPolicyDocumentPreview } from "@/domains/privacy/loadLegalPolicyDocumentPreview";
import type { PublicLegalAcceptancePolicy } from "@/domains/privacy/types";
import { userFacingError } from "@/lib/userMessages";

type LegalPolicyDocumentPreviewDialogProps = {
  policy: PublicLegalAcceptancePolicy | null;
  onClose: () => void;
};

function LegalDocumentFilePreview({
  kind,
  previewUrl,
  title,
  blob,
  onOpenExternal,
}: {
  kind: DocumentFileKind;
  previewUrl: string;
  title: string;
  blob: Blob;
  onOpenExternal: () => void;
}) {
  if (kind === "pdf" && !supportsEmbeddedPdfPreview()) {
    return (
      <DocumentPdfCanvasPreview
        blob={blob}
        title={title}
        onOpenExternal={onOpenExternal}
      />
    );
  }
  if (kind === "pdf") {
    return (
      <iframe
        title={`Visualização de ${title}`}
        src={documentPdfPreviewSrc(previewUrl)}
        className={`${DOCUMENT_PREVIEW_FRAME_CLASS} bg-[var(--score-page)]`}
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

export function LegalPolicyDocumentPreviewDialog({
  policy,
  onClose,
}: LegalPolicyDocumentPreviewDialogProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [kind, setKind] = useState<DocumentFileKind | null>(null);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [filename, setFilename] = useState("");

  useEffect(() => {
    if (!policy) {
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

    void loadLegalPolicyDocumentPreview(policy)
      .then((file) => {
        if (!active) return;
        setFilename(file.filename);
        setKind(file.kind);
        setBlob(file.blob);
        if (file.kind === "pdf" || file.kind === "image") {
          objectUrl = URL.createObjectURL(file.blob);
          setPreviewUrl(objectUrl);
        }
      })
      .catch((caught) => {
        if (!active) return;
        setError(
          userFacingError(caught, "Não foi possível carregar o documento."),
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [policy?.code, policy?.documentId, policy?.title]);

  const openExternal = () => {
    if (!previewUrl) return;
    const opened = window.open(previewUrl, "_blank", "noopener,noreferrer");
    if (!opened) window.location.assign(previewUrl);
  };

  const showPreview =
    !loading && !error && previewUrl && blob && (kind === "pdf" || kind === "image");

  return (
    <EntityDialog
      open={Boolean(policy)}
      title={policy?.title ?? "Documento legal"}
      description={
        policy?.versionCode
          ? `Versão ${policy.versionCode}`
          : undefined
      }
      placement="viewport-85"
      confirmBeforeClose={false}
      onClose={onClose}
    >
      <div className="flex min-h-0 flex-1 flex-col gap-4 px-4 pb-6 pt-2 sm:px-6">
        {loading ? <MusicLoader label="Carregando documento…" /> : null}
        {error ? <DestructiveAlert>{error}</DestructiveAlert> : null}
        {showPreview && previewUrl && blob && kind ? (
          <LegalDocumentFilePreview
            kind={kind}
            previewUrl={previewUrl}
            title={policy?.title ?? "documento"}
            blob={blob}
            onOpenExternal={openExternal}
          />
        ) : null}
        {!loading && !error && kind === "other" && blob ? (
          <p className="text-sm text-[var(--muted)]" role="status">
            Use baixar para abrir este formato no seu dispositivo.
          </p>
        ) : null}
        {blob ? (
          <div className="flex flex-wrap justify-end gap-2">
            {showPreview ? (
              <button
                type="button"
                className="btn-outline-primary min-h-11 px-4"
                onClick={openExternal}
              >
                Abrir em nova aba
              </button>
            ) : null}
            <button
              type="button"
              className="btn-secondary min-h-11 px-4"
              onClick={() => downloadBlob(blob, filename || "documento")}
            >
              Baixar arquivo
            </button>
          </div>
        ) : null}
      </div>
    </EntityDialog>
  );
}