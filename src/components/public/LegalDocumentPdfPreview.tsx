"use client";

import { useEffect, useState } from "react";

import { DocumentPdfCanvasPreview } from "@/components/domain/documents/DocumentPdfCanvasPreview";
import { MusicLoader } from "@/components/MusicLoader";
import { DestructiveAlert } from "@/components/shared/DestructiveAlert";
import {
  DOCUMENT_PREVIEW_FRAME_CLASS,
  documentPdfPreviewSrc,
  supportsEmbeddedPdfPreview,
} from "@/domains/documents/documentPreview";
import { getApiUrl } from "@/config/environment";

type LegalDocumentPdfPreviewProps = {
  fileUrl: string;
  title: string;
};

export function LegalDocumentPdfPreview({
  fileUrl,
  title,
}: LegalDocumentPdfPreviewProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let created: string | null = null;
    setLoading(true);
    setError(null);
    setBlob(null);
    setObjectUrl(null);

    const absolute = fileUrl.startsWith("http")
      ? fileUrl
      : `${getApiUrl()}${fileUrl}`;

    void fetch(absolute, { credentials: "omit" })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        return response.blob();
      })
      .then((nextBlob) => {
        if (!active) return;
        created = URL.createObjectURL(nextBlob);
        setBlob(nextBlob);
        setObjectUrl(created);
      })
      .catch(() => {
        if (!active) return;
        setError("Não foi possível carregar a prévia do PDF.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      if (created) URL.revokeObjectURL(created);
    };
  }, [fileUrl]);

  if (loading) {
    return <MusicLoader label="Carregando documento…" />;
  }
  if (error) {
    return <DestructiveAlert>{error}</DestructiveAlert>;
  }
  if (!objectUrl || !blob) return null;

  const openExternal = () => {
    const opened = window.open(objectUrl, "_blank", "noopener,noreferrer");
    if (!opened) window.location.assign(objectUrl);
  };

  if (!supportsEmbeddedPdfPreview()) {
    return (
      <DocumentPdfCanvasPreview
        blob={blob}
        title={title}
        onOpenExternal={openExternal}
      />
    );
  }

  return (
    <iframe
      title={`Visualização de ${title}`}
      src={documentPdfPreviewSrc(objectUrl)}
      className={`${DOCUMENT_PREVIEW_FRAME_CLASS} bg-[var(--score-page)]`}
    />
  );
}