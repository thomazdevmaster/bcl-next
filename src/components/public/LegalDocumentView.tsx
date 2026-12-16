import Link from "next/link";

import { StatusPill } from "@/components/shared/StatusPill";
import { sanitizePublicDocumentHtml } from "@/domains/documents/documentPublicHtml";
import type { PublicTransparencyDocument } from "@/domains/documents/types";
import type { LegalPageDefinition } from "@/domains/documents/legalContent";
import { getApiUrl } from "@/config/environment";

import { LegalDocumentPdfPreview } from "./LegalDocumentPdfPreview";

type LegalDocumentViewProps = {
  page: LegalPageDefinition;
  published: PublicTransparencyDocument[];
};

const legalHtmlProseClass =
  "legal-document-html mx-auto max-w-none text-[var(--foreground)] text-[15px] leading-relaxed [&_h1]:mb-4 [&_h1]:text-2xl [&_h1]:font-semibold [&_h2]:mb-3 [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:mb-2 [&_h3]:mt-6 [&_h3]:text-lg [&_h3]:font-semibold [&_p]:mb-4 [&_li]:mb-1 [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_table]:my-4 [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-[var(--border)] [&_td]:p-2 [&_th]:border [&_th]:border-[var(--border)] [&_th]:bg-[var(--card)] [&_th]:p-2 [&_img]:mx-auto [&_img]:max-w-full [&_a]:font-medium [&_a]:text-[var(--info)] [&_a]:underline [&_a]:underline-offset-2";

export function LegalDocumentView({ page, published }: LegalDocumentViewProps) {
  const doc = published[0] ?? null;
  const awaitingValidation = !doc;
  const bodyHtml = doc?.bodyHtml?.trim() ?? "";
  const renderedHtml = bodyHtml
    ? sanitizePublicDocumentHtml(bodyHtml)
    : "";

  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
        Documento legal
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">{page.title}</h1>
      {awaitingValidation ? (
        <StatusPill tone="warning" className="mt-3 gap-1.5 px-3 py-1 text-sm">
          <span className="material-icons text-base" aria-hidden>
            pending
          </span>
          Aguardando validação jurídica
        </StatusPill>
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
            A secretaria ainda não publicou a versão oficial deste documento no portal.
            Enquanto isso, você pode enviar solicitações pelo{" "}
            <Link href="/privacidade/solicitacoes" className="font-medium">
              canal LGPD
            </Link>
            .
          </p>
        </section>
      ) : (
        <section className="mt-8 space-y-6">
          {doc.description ? (
            <p className="text-[var(--muted)]">{doc.description}</p>
          ) : null}
          {renderedHtml ? (
            <div
              className={`rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-8 ${legalHtmlProseClass}`}
              dangerouslySetInnerHTML={{ __html: renderedHtml }}
            />
          ) : (
            <LegalDocumentPdfPreview fileUrl={doc.fileUrl} title={doc.title} />
          )}
          <div className="flex flex-wrap gap-3">
            <a
              href={`${getApiUrl()}${doc.fileUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary inline-flex min-h-11 items-center gap-2 px-4 no-underline"
            >
              <span className="material-icons text-xl" aria-hidden>
                picture_as_pdf
              </span>
              Abrir PDF ({doc.versionCode})
            </a>
            {!renderedHtml ? null : (
              <p className="self-center text-sm text-[var(--muted)]">
                O texto acima corresponde à versão publicada em PDF.
              </p>
            )}
          </div>
        </section>
      )}
    </article>
  );
}