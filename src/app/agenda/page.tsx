"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

import { MusicLoader } from "@/components/MusicLoader";
import { PortalPageHeader } from "@/components/public/PortalPageHeader";
import { AgendaUpcomingEventsGrid } from "@/components/public/AgendaUpcomingEventsGrid";
import { PresentationEventCard } from "@/components/public/PresentationEventCard";
import { listPortalAgendaEvents } from "@/domains/internalAgenda/portalApi";
import { portalAgendaEventToPresentation } from "@/domains/internalAgenda/portalEvent";
import type { Presentation } from "@/domains/presentations/types";
import {
  pastPublicPresentations,
  upcomingPortalPresentations,
} from "@/lib/publicPortal";

export default function AgendaPage() {
  const [items, setItems] = useState<Presentation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAgenda = useCallback(() => {
    listPortalAgendaEvents()
      .then((list) => list.map(portalAgendaEventToPresentation))
      .then((list) => setItems(list))
      .catch(() =>
        setError(
          "Não foi possível carregar a agenda. Verifique sua conexão e tente novamente.",
        ),
      )
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchAgenda();
  }, [fetchAgenda]);

  const retryAgenda = () => {
    setLoading(true);
    setError(null);
    fetchAgenda();
  };

  const upcoming = useMemo(() => upcomingPortalPresentations(items), [items]);
  const past = useMemo(() => pastPublicPresentations(items), [items]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:py-10 md:py-12">
      <PortalPageHeader
        title="Agenda"
        description="Eventos públicos e convites em que você participa. Faça login para ver apresentações internas da banda."
        actions={
          <Link
            href="/"
            className="btn-outline-primary inline-flex min-h-11 items-center gap-1 px-4 text-sm"
          >
            <span className="material-icons text-lg" aria-hidden>
              home
            </span>
            Início
          </Link>
        }
      />

      {error ? (
        <div
          className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--destructive)]/40 bg-[var(--destructive)]/5 p-4 text-sm text-[var(--destructive)]"
          role="alert"
        >
          <span>{error}</span>
          <button
            type="button"
            className="min-h-11 rounded-lg px-3 font-semibold underline underline-offset-2"
            onClick={retryAgenda}
          >
            Tentar novamente
          </button>
        </div>
      ) : null}

      {loading ? (
        <MusicLoader label="Carregando agenda…" className="mt-10" />
      ) : null}

      {!loading && !error ? (
        <>
          <section className="mt-10">
            <h2 className="text-xl font-semibold">Próximos eventos</h2>
            {upcoming.length === 0 ? (
              <p className="mt-4 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)] p-8 text-[var(--muted)]">
                Nenhum evento público agendado. Volte em breve ou acompanhe o{" "}
                <Link href="/blog" className="text-[var(--color-brand-strong)]">
                  blog
                </Link>
                .
              </p>
            ) : (
              <AgendaUpcomingEventsGrid className="mt-6">
                {upcoming.map((item) => (
                  <PresentationEventCard key={item.id} event={item} />
                ))}
              </AgendaUpcomingEventsGrid>
            )}
          </section>

          {past.length > 0 ? (
            <section className="mt-14 border-t border-[var(--border)] pt-10">
              <h2 className="text-xl font-semibold text-[var(--muted)]">
                Eventos anteriores
              </h2>
              <ul className="mt-6 space-y-3">
                {past.slice(0, 5).map((item) => (
                  <li key={item.id}>
                    <Link
                      href={`/agenda/${item.id}`}
                      className="flex min-h-11 flex-col gap-1 rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-3 no-underline hover:border-[var(--primary)] hover:no-underline sm:flex-row sm:items-center sm:justify-between"
                    >
                      <span className="font-medium text-[var(--foreground)]">
                        {item.title}
                      </span>
                      <span className="text-sm text-[var(--muted)]">
                        {new Date(item.startsAt).toLocaleDateString("pt-BR", {
                          timeZone: "America/Sao_Paulo",
                        })}{" "}
                        · {item.venue}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
