"use client";

import { TfDevBrandMark } from "@/components/public/TfDevBrandMark";
import {
  TF_DEV_LINKEDIN_URL,
  TF_DEV_LOGO_ALT,
} from "@/core/institution/tfDevBrand";

export function SiteFooterCredits() {
  const year = new Date().getFullYear();

  return (
    <div className="border-t border-[var(--border)] bg-[var(--background)] px-4 pb-[env(safe-area-inset-bottom,0px)]">
      <div className="mx-auto flex max-w-6xl flex-col items-stretch gap-0 sm:flex-row sm:items-center sm:justify-between">
        <p className="m-0 shrink-0 text-center text-sm leading-none text-[var(--muted)] sm:text-left">
          © {year} Todos os direitos reservados.
        </p>
        <a
          href={TF_DEV_LINKEDIN_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="m-0 inline-flex shrink-0 p-0 leading-none opacity-90 transition-opacity hover:opacity-100 focus-visible:opacity-100"
          aria-label={`${TF_DEV_LOGO_ALT} — LinkedIn (abre em nova aba)`}
        >
          <TfDevBrandMark />
        </a>
      </div>
    </div>
  );
}