"use client";

import Link from "next/link";

import { TfDevBrandMark } from "@/components/public/TfDevBrandMark";
import {
  TF_DEV_DISPLAY_NAME,
  TF_DEV_GITHUB_URL,
  TF_DEV_LINKEDIN_URL,
} from "@/core/institution/tfDevBrand";

export function SobreDevelopmentCard() {
  return (
    <section
      className="mx-auto max-w-6xl px-4 pb-12 pt-4 sm:pb-16"
      aria-labelledby="sobre-desenvolvimento"
    >
      <article className="grid grid-cols-1 gap-8 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-[var(--shadow-soft)] sm:grid-cols-[minmax(14rem,22rem)_minmax(0,1fr)] sm:items-center sm:gap-10 sm:p-8 lg:grid-cols-[minmax(16rem,28rem)_minmax(0,1fr)]">
        <Link
          href={TF_DEV_LINKEDIN_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full min-h-11 max-w-[28rem] justify-self-center opacity-95 transition-opacity hover:opacity-100 focus-visible:opacity-100 sm:max-w-none sm:justify-self-stretch"
          aria-label={`${TF_DEV_DISPLAY_NAME} no LinkedIn (abre em nova aba)`}
        >
          <TfDevBrandMark size="feature" />
        </Link>

        <div className="min-w-0">
          <h2
            id="sobre-desenvolvimento"
            className="text-lg font-semibold text-[var(--foreground)] sm:text-xl"
          >
            {TF_DEV_DISPLAY_NAME}
          </h2>
          <p className="mt-3 text-pretty text-sm leading-relaxed text-[var(--muted)] sm:text-base">
            Este aplicativo é desenvolvido e mantido de forma independente por Thomaz
            Franklin (thomazFranklinDev), unindo engenharia de software moderna e
            interfaces intuitivas para resolver problemas reais.
          </p>

          <ul className="mt-5 flex flex-col gap-2 md:flex-row md:flex-wrap md:gap-x-6">
            <li>
              <Link
                href={TF_DEV_LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[var(--color-brand-strong)] no-underline hover:underline"
              >
                <span className="material-icons text-lg" aria-hidden>
                  work
                </span>
                <span>
                  <span className="text-[var(--muted)]">Perfil Profissional:</span>{" "}
                  LinkedIn
                </span>
              </Link>
            </li>
            <li>
              <Link
                href={TF_DEV_GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[var(--color-brand-strong)] no-underline hover:underline"
              >
                <span className="material-icons text-lg" aria-hidden>
                  code
                </span>
                <span>
                  <span className="text-[var(--muted)]">Código &amp; Portfólio:</span>{" "}
                  GitHub
                </span>
              </Link>
            </li>
          </ul>
        </div>
      </article>
    </section>
  );
}