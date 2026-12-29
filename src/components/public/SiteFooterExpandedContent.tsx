import { PORTAL_TRANSPARENCY_FOOTER } from "@/core/institution/transparencyFooter";

import { LegalFooterLinks } from "./LegalFooterLinks";

/** Conteúdo expandido do rodapé (texto institucional + documentos legais). */
export function SiteFooterExpandedContent() {
  const transparency = PORTAL_TRANSPARENCY_FOOTER;

  return (
    <div className="border-b border-[var(--border)] bg-[color-mix(in_srgb,var(--card)_94%,var(--background))] px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] px-5 py-6 sm:px-8 sm:py-8">
          <section aria-labelledby="site-footer-transparency-expanded">
            <h2
              id="site-footer-transparency-expanded"
              className="m-0 text-lg font-semibold text-[var(--foreground)]"
            >
              {transparency.title}
            </h2>
            <p className="mt-2 max-w-[52ch] text-sm leading-relaxed text-[var(--muted)]">
              {transparency.body}
            </p>
          </section>

          <div className="mt-8 border-t border-[var(--border)] pt-6">
            <p className="mb-3 text-sm font-medium text-[var(--foreground)]">
              Documentos legais
            </p>
            <LegalFooterLinks linkClassName="inline-flex min-h-11 items-center text-sm text-[var(--muted)] no-underline hover:text-[var(--color-brand-strong)]" />
          </div>
        </div>
      </div>
    </div>
  );
}