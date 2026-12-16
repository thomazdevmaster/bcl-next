"use client";

import { useEffect, useMemo } from "react";

import { DocumentPdfCanvasPreview } from "@/components/domain/documents/DocumentPdfCanvasPreview";
import { EntityDialog } from "@/components/shared/EntityDialog";

type Props = {
  open: boolean;
  title: string;
  html: string;
  pdfBase64?: string;
  blob?: Blob | null;
  contentType?: string;
  onClose: () => void;
};

function pdfBlobFromBase64(pdfBase64: string): Blob {
  const binary = atob(pdfBase64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return new Blob([bytes], { type: "application/pdf" });
}

export function EnrollmentPreviewDialog({
  open,
  title,
  html,
  pdfBase64,
  blob: providedBlob = null,
  contentType,
  onClose,
}: Props) {
  const blob = useMemo(() => {
    if (!open) return null;
    if (providedBlob) return providedBlob;
    if (!pdfBase64) return null;
    return pdfBlobFromBase64(pdfBase64);
  }, [open, pdfBase64, providedBlob]);

  const imageUrl = useMemo(() => {
    if (!open || !blob) return null;
    const type = contentType || blob.type;
    if (!type.startsWith("image/")) return null;
    return URL.createObjectURL(blob);
  }, [blob, contentType, open]);

  useEffect(() => {
    return () => {
      if (imageUrl) URL.revokeObjectURL(imageUrl);
    };
  }, [imageUrl]);

  return (
    <EntityDialog
      open={open}
      title={title}
      size="xl"
      placement="viewport-85"
      confirmBeforeClose={false}
      onClose={onClose}
    >
      {imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageUrl}
          alt={`Prévia de ${title}`}
          className="mx-auto max-h-[70vh] w-auto max-w-full rounded-xl border border-[var(--border)] bg-white object-contain"
        />
      ) : blob ? (
        <DocumentPdfCanvasPreview
          blob={blob}
          title={title}
          onOpenExternal={() => {
            const url = URL.createObjectURL(blob);
            window.open(url, "_blank", "noopener,noreferrer");
          }}
        />
      ) : (
        <iframe
          title={`Prévia de ${title}`}
          className="min-h-[60vh] w-full rounded-xl border border-[var(--border)] bg-white"
          srcDoc={html}
        />
      )}
    </EntityDialog>
  );
}
