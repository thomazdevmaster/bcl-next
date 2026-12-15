"use client";

import { useEffect, useState } from "react";

import { MusicLoader } from "@/components/MusicLoader";
import { listDocumentVersions } from "@/domains/documents/api";
import { fetchDocumentVersionFile } from "@/domains/documents/templateApi";
import type { DocumentVersionRecord } from "@/domains/documents/types";
import { downloadBlob } from "@/domains/documents/documentFile";
import { userFacingError } from "@/lib/userMessages";

type DocumentVersionHistoryPanelProps = {
  documentId: number;
  currentVersionCode?: string | null;
};

export function DocumentVersionHistoryPanel({
  documentId,
  currentVersionCode,
}: DocumentVersionHistoryPanelProps) {
  const [versions, setVersions] = useState<DocumentVersionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    void listDocumentVersions(documentId)
      .then((rows) => {
        if (!cancelled) setVersions(rows);
      })
      .catch((caught) => {
        if (!cancelled) {
          setError(userFacingError(caught, "Não foi possível carregar versões."));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [documentId]);

  const downloadVersion = async (version: DocumentVersionRecord) => {
    setDownloadingId(version.id);
    try {
      const blob = await fetchDocumentVersionFile(documentId, version.id);
      downloadBlob(
        blob,
        version.originalFilename ?? `documento-${version.versionCode}.pdf`,
      );
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível baixar a versão."));
    } finally {
      setDownloadingId(null);
    }
  };

  if (loading) {
    return <MusicLoader label="Carregando histórico de versões…" />;
  }

  if (error) {
    return (
      <p role="alert" className="text-sm text-[var(--destructive)]">
        {error}
      </p>
    );
  }

  if (versions.length === 0) {
    return null;
  }

  return (
    <section
      className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4"
      aria-labelledby="document-version-history-title"
    >
      <h2
        id="document-version-history-title"
        className="text-sm font-semibold text-[var(--foreground)]"
      >
        Histórico de versões
      </h2>
      <ul className="mt-3 divide-y divide-[var(--border)] text-sm">
        {versions.map((version) => {
          const isCurrent = version.versionCode === currentVersionCode;
          return (
            <li
              key={version.id}
              className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-medium">
                  {version.versionCode}
                  {isCurrent ? (
                    <span className="ml-2 text-xs font-normal text-[var(--muted)]">
                      (atual)
                    </span>
                  ) : null}
                </p>
                <p className="text-xs text-[var(--muted)]">
                  {version.changeReason ?? version.source ?? "Versão"}
                  {version.sha256Hash
                    ? ` · SHA-256 ${version.sha256Hash.slice(0, 10)}…`
                    : ""}
                </p>
              </div>
              <button
                type="button"
                className="min-h-11 rounded-full border border-[var(--border)] px-4 text-sm"
                disabled={downloadingId === version.id}
                onClick={() => void downloadVersion(version)}
              >
                {downloadingId === version.id ? "Baixando…" : "Baixar PDF"}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}