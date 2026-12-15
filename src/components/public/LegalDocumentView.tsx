import Link from "next/link";

import type { PublicTransparencyDocument } from "@/domains/documents/types";
import type { LegalPageDefinition } from "@/domains/documents/legalContent";
import { getApiUrl } from "@/config/environment";

type LegalDocumentViewProps = {
  page: LegalPageDefinition;
  published: PublicTransparencyDocument[];
};

export function LegalDocumentView({ page, published }: LegalDocumentViewProps) {
  const doc = published[0] ?? null;
  const awaitingValidation = !doc;

  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
        Documento legal
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">{page.title}</h1>
      {awaitingValidation ? (
        <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-sm text-amber-900 dark:text-amber-100">
          <span className="material-icons text-base" aria-hidden>
            pending
          </span>
          Aguardando validação jurídica
        </p>
      ) : (
        <p className="mt-3 text-sm text-[var(--muted)]">
          Versão publicada{" "}
          <span className="font-mono text-[var(--foreground)]">
            {doc.versionCode}
          </span>
          {doc.sha256 ? (
            <>
              {" "}
              · integridade{" "}
              <span className="font-mono text-xs">{doc.sha256.slice(0, 12)}…</span>
            </>
          ) : null}
        </p>
      )}

      {awaitingValidation ? (
        <section className="prose prose-neutral mt-8 max-w-none dark:prose-invert">
          <p>{page.draftIntro}</p>
          <p className="text-sm text-[var(--muted)]">
            Enquanto o texto definitivo não é publicado, você pode enviar solicitações
            pelo{" "}
            <Link href="/privacidade/solicitacoes" className="font-medium">
              canal LGPD
            </Link>
            .
          </p>
        </section>
      ) : (
        <section className="mt-8 space-y-4">
          {doc.description ? (
            <p className="text-[var(--muted)]">{doc.description}</p>
          ) : null}
          <a
            href={`${getApiUrl()}${doc.fileUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary inline-flex min-h-11 items-center gap-2 px-4 no-underline"
          >
            <span className="material-icons text-xl" aria-hidden>
              picture_as_pdf
            </span>
            Abrir PDF ({doc.versionCode})
          </a>
        </section>
      )}
    </article>
  );
}