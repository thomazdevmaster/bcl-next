"use client";

import { useEffect, useMemo, useState } from "react";

import { MusicLoader } from "@/components/MusicLoader";
import { listPublicTransparencyDocuments } from "@/domains/documents/api";
import type { PublicTransparencyDocument } from "@/domains/documents/types";
import { getApiUrl } from "@/config/environment";
import { userFacingError } from "@/lib/userMessages";

function groupByCategory(docs: PublicTransparencyDocument[]) {
  const map = new Map<
    string,
    { title: string; slug?: string; items: PublicTransparencyDocument[] }
  >();
  for (const doc of docs) {
    const key = doc.categoryName ?? "Institucional";
    const entry = map.get(key) ?? {
      title: key,
      slug: doc.categorySlug,
      items: [],
    };
    entry.items.push(doc);
    map.set(key, entry);
  }
  return [...map.values()].sort((a, b) =>
    a.title.localeCompare(b.title, "pt-BR"),
  );
}

export function TransparencyDocumentList() {
  const [docs, setDocs] = useState<PublicTransparencyDocument[]>([]);
  const [year, setYear] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    const referenceYear = year.trim() ? Number(year) : undefined;
    void listPublicTransparencyDocuments({
      referenceYear: Number.isFinite(referenceYear) ? referenceYear : undefined,
    })
      .then((rows) => {
        if (!cancelled) setDocs(rows);
      })
      .catch((caught) => {
        if (!cancelled) {
          setError(userFacingError(caught, "Não foi possível carregar os documentos."));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [year]);

  const sections = useMemo(() => groupByCategory(docs), [docs]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <p className="max-w-2xl text-[var(--muted)]">
          Estatuto, prestação de contas, certidões e demais documentos publicados para
          transparência, conforme a legislação aplicável a organizações da sociedade civil.
        </p>
        <label className="flex min-h-11 flex-col text-sm">
          <span className="mb-1 font-medium text-[var(--foreground)]">
            Ano de referência
          </span>
          <input
            type="number"
            inputMode="numeric"
            min={1990}
            max={2100}
            value={year}
            onChange={(event) => setYear(event.target.value)}
            placeholder="Todos"
            className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-2"
          />
        </label>
      </div>

      {loading ? (
        <MusicLoader label="Carregando documentos públicos…" />
      ) : error ? (
        <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm">
          {error}
        </p>
      ) : sections.length === 0 ? (
        <p className="text-[var(--muted)]">
          Nenhum documento publicado no canal de transparência ainda.
        </p>
      ) : (
        sections.map((section) => (
          <section key={section.title} aria-labelledby={`transparency-${section.title}`}>
            <h2
              id={`transparency-${section.title}`}
              className="text-xl font-semibold tracking-tight"
            >
              {section.title}
            </h2>
            <ul className="mt-4 divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--card)]">
              {section.items.map((doc) => (
                <li
                  key={doc.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-[var(--foreground)]">{doc.title}</p>
                    <p className="mt-1 text-sm text-[var(--muted)]">
                      {doc.referenceYear ? `Ano ${doc.referenceYear}` : "Sem ano"}
                      {doc.versionCode ? ` · ${doc.versionCode}` : ""}
                    </p>
                  </div>
                  <a
                    href={`${getApiUrl()}${doc.fileUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-[var(--border)] px-4 text-sm font-medium no-underline hover:bg-[var(--background)]"
                  >
                    <span className="material-icons text-lg" aria-hidden>
                      download
                    </span>
                    Abrir arquivo
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}