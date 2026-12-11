"use client";

import { useEffect, useRef, useState } from "react";

import { DOCUMENT_PREVIEW_FRAME_CLASS } from "@/domains/documents/documentPreview";
import { loadPdfJs } from "@/domains/documents/documentPdfJs";

export function DocumentPdfCanvasPreview({
  blob,
  title,
  onOpenExternal,
}: {
  blob: Blob;
  title: string;
  onOpenExternal: () => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const container = containerRef.current;
    if (!container) return;

    setLoading(true);
    setError(null);
    container.replaceChildren();

    void (async () => {
      try {
        const pdfjs = await loadPdfJs();
        const data = await blob.arrayBuffer();
        const pdf = await pdfjs.getDocument({ data }).promise;
        if (cancelled) return;

        const width = Math.max(container.clientWidth, 280);

        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
          if (cancelled) return;
          const page = await pdf.getPage(pageNum);
          const baseViewport = page.getViewport({ scale: 1 });
          const scale = width / baseViewport.width;
          const viewport = page.getViewport({ scale });

          const canvas = document.createElement("canvas");
          const context = canvas.getContext("2d");
          if (!context) continue;

          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);
          canvas.className =
            "mx-auto mb-3 max-w-full rounded-lg border border-[var(--border)] bg-white shadow-sm";
          canvas.setAttribute("role", "img");
          canvas.setAttribute(
            "aria-label",
            `${title} — página ${pageNum} de ${pdf.numPages}`,
          );

          await page.render({ canvasContext: context, viewport }).promise;
          if (cancelled) return;
          container.appendChild(canvas);
        }
      } catch {
        if (!cancelled) {
          setError("Não foi possível renderizar o PDF neste dispositivo.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [blob, title]);

  return (
    <div
      className={`${DOCUMENT_PREVIEW_FRAME_CLASS} flex flex-col overflow-hidden`}
      aria-label={`Visualização de ${title}`}
    >
      {loading ? (
        <p className="shrink-0 p-4 text-sm text-[var(--muted)]" role="status">
          Preparando páginas…
        </p>
      ) : null}
      {error ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
          <p className="text-sm text-[var(--destructive)]" role="alert">
            {error}
          </p>
          <button
            type="button"
            className="btn-primary min-h-11 w-full max-w-xs px-4"
            onClick={onOpenExternal}
          >
            Abrir no leitor do aparelho
          </button>
        </div>
      ) : (
        <div
          ref={containerRef}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2"
        />
      )}
    </div>
  );
}