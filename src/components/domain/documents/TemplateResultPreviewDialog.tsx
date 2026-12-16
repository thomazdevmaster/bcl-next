"use client";

import { useEffect, useRef, useState } from "react";

import { DocumentPdfCanvasPreview } from "@/components/domain/documents/DocumentPdfCanvasPreview";
import { EntityDialog } from "@/components/shared/EntityDialog";
import { MusicLoader } from "@/components/MusicLoader";
import {
  DOCUMENT_PREVIEW_FRAME_CLASS,
  documentPdfPreviewSrc,
  supportsEmbeddedPdfPreview,
  withDocumentLinksOpeningInNewTab,
} from "@/domains/documents/documentPreview";
import { previewDocumentTemplateDraft } from "@/domains/documents/templateApi";
import { buildSampleFormValues } from "@/domains/documents/templateVersionHelpers";
import type {
  DocumentPageSettings,
  TemplateFormField,
} from "@/domains/documents/types";
import { userFacingError } from "@/lib/userMessages";

type TemplateResultPreviewDialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  bodyHtml: string;
  headerFragmentId: number | null;
  footerFragmentId: number | null;
  pageSettings: DocumentPageSettings;
  formFields: TemplateFormField[];
};

export function TemplateResultPreviewDialog({
  open,
  onClose,
  title,
  bodyHtml,
  headerFragmentId,
  footerFragmentId,
  pageSettings,
  formFields,
}: TemplateResultPreviewDialogProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);
  const [htmlDoc, setHtmlDoc] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"pdf" | "html">("pdf");

  const payloadRef = useRef({
    title,
    bodyHtml,
    headerFragmentId,
    footerFragmentId,
    pageSettings,
    formFields,
  });
  payloadRef.current = {
    title,
    bodyHtml,
    headerFragmentId,
    footerFragmentId,
    pageSettings,
    formFields,
  };

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    let createdUrl: string | null = null;
    setLoading(true);
    setError(null);
    setPdfUrl(null);
    setPdfBlob(null);
    setHtmlDoc(null);
    setViewMode("pdf");

    const snapshot = payloadRef.current;
    const sampleFormValues = buildSampleFormValues(snapshot.formFields);

    void previewDocumentTemplateDraft({
      title: snapshot.title || "Prévia do documento",
      bodyHtml: snapshot.bodyHtml,
      headerFragmentId: snapshot.headerFragmentId,
      footerFragmentId: snapshot.footerFragmentId,
      pageSettings: snapshot.pageSettings,
      formValues: sampleFormValues,
      asPdf: true,
    })
      .then((response) => {
        if (cancelled) return;
        setHtmlDoc(
          response.html
            ? withDocumentLinksOpeningInNewTab(response.html)
            : null,
        );
        if (response.pdfBase64) {
          const binary = window.atob(response.pdfBase64);
          const bytes = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i += 1) {
            bytes[i] = binary.charCodeAt(i);
          }
          const blob = new Blob([bytes], { type: "application/pdf" });
          createdUrl = URL.createObjectURL(blob);
          setPdfBlob(blob);
          setPdfUrl(createdUrl);
        }
      })
      .catch((caught) => {
        if (!cancelled) {
          setError(
            userFacingError(
              caught,
              "Não foi possível renderizar a prévia do documento.",
            ),
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [open]);

  return (
    <EntityDialog
      open={open}
      title="Prévia do resultado"
      description="Documento renderizado com cabeçalho (máx. 3 cm), corpo, marca d'água e rodapé de 1 linha."
      size="xl"
      placement="viewport-85"
      onClose={onClose}
    >
      <div className="space-y-4">
        {loading ? (
          <MusicLoader label="Renderizando prévia do documento…" />
        ) : null}

        {error ? (
          <p
            role="alert"
            className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-700 dark:text-red-300"
          >
            {error}
          </p>
        ) : null}

        {!loading && pdfUrl && pdfBlob ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-[var(--muted)]">
                Variáveis e listas preenchidas com dados de exemplo.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {htmlDoc ? (
                  <button
                    type="button"
                    onClick={() =>
                      setViewMode((prev) => (prev === "pdf" ? "html" : "pdf"))
                    }
                    className="btn-outline-primary inline-flex min-h-11 items-center gap-1.5 px-4 text-sm"
                  >
                    <span className="material-icons text-[18px]" aria-hidden>
                      {viewMode === "pdf" ? "article" : "picture_as_pdf"}
                    </span>
                    {viewMode === "pdf" ? "Ver HTML" : "Ver PDF"}
                  </button>
                ) : null}
                <a
                  href={pdfUrl}
                  download={`${(title || "previa-template").trim()}.pdf`}
                  className="btn-outline-primary inline-flex min-h-11 items-center gap-1.5 px-4 text-sm"
                >
                  <span className="material-icons text-[18px]" aria-hidden>
                    download
                  </span>
                  Baixar PDF
                </a>
                <a
                  href={pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline-primary inline-flex min-h-11 items-center gap-1.5 px-4 text-sm"
                >
                  <span className="material-icons text-[18px]" aria-hidden>
                    open_in_new
                  </span>
                  Abrir PDF em nova aba
                </a>
              </div>
            </div>
            {viewMode === "html" && htmlDoc ? (
              <iframe
                srcDoc={htmlDoc}
                title="Prévia HTML do template"
                className={`${DOCUMENT_PREVIEW_FRAME_CLASS} bg-white`}
              />
            ) : !supportsEmbeddedPdfPreview() ? (
              <DocumentPdfCanvasPreview
                blob={pdfBlob}
                title={title || "Prévia em PDF do template"}
                onOpenExternal={() => {
                  window.open(pdfUrl, "_blank", "noopener,noreferrer");
                }}
              />
            ) : (
              <iframe
                key={pdfUrl}
                src={documentPdfPreviewSrc(pdfUrl)}
                title="Prévia em PDF do template"
                className={`${DOCUMENT_PREVIEW_FRAME_CLASS} bg-white`}
              />
            )}
          </div>
        ) : null}

        {!loading && !pdfUrl && htmlDoc ? (
          <iframe
            srcDoc={htmlDoc}
            title="Prévia HTML do template"
            className="h-[65dvh] w-full rounded-xl border border-[var(--border)] bg-white"
          />
        ) : null}
      </div>
    </EntityDialog>
  );
}
