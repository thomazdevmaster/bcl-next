"use client";

import Link from "next/link";

const DEFAULT_LIST_HREF = "/gestao/secretaria/agenda-interna";

export function InternalAgendaViewCloseBar({
  listHref = DEFAULT_LIST_HREF,
}: {
  listHref?: string;
}) {
  return (
    <div className="mt-6 flex justify-end border-t border-[var(--border)] pt-4">
      <Link
        href={listHref}
        className="btn-primary inline-flex min-h-11 items-center justify-center gap-2 px-5 text-sm font-semibold no-underline"
      >
        <span className="material-icons text-lg" aria-hidden>
          close
        </span>
        Fechar
      </Link>
    </div>
  );
}