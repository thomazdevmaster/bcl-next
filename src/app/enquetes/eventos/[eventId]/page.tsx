"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { MusicLoader } from "@/components/MusicLoader";
import { PollResultsBlock } from "@/components/domain/polls/PollResultsBlock";
import { useAuth } from "@/contexts/AuthContext";
import { getPollEventShowcase } from "@/domains/polls/eventApi";
import {
  POLL_EVENT_STATUS_LABEL,
  type PollEventShowcase,
} from "@/domains/polls/eventTypes";
import { POLL_STATUS_LABEL, type PollStatus } from "@/domains/polls/types";
import { usePolling } from "@/hooks/usePolling";
import { userFacingError } from "@/lib/userMessages";

export default function EventoEnquetesHubPage() {
  const params = useParams();
  const eventId = Number(params.eventId);
  const { isHydrated, isLoggedIn } = useAuth();
  const [showcase, setShowcase] = useState<PollEventShowcase | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!Number.isFinite(eventId)) return;
    try {
      const data = await getPollEventShowcase(eventId);
      setShowcase(data);
      setError(null);
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível abrir o evento."));
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    if (!isHydrated || !isLoggedIn) {
      setLoading(false);
      if (!isLoggedIn) setError("Faça login para ver o evento.");
      return;
    }
    void load();
  }, [isHydrated, isLoggedIn, load]);

  const shouldPoll =
    showcase != null &&
    showcase.pollResults.some(
      (item) =>
        item.status === "published" || item.status === "results_revealed",
    );

  usePolling(() => void load(), {
    enabled: Boolean(isLoggedIn && shouldPoll),
  });

  if (loading) {
    return (
      <main className="mx-auto max-w-3xl p-4 sm:p-6">
        <MusicLoader label="Carregando evento…" />
      </main>
    );
  }

  if (error || !showcase) {
    return (
      <main className="mx-auto max-w-3xl p-4 sm:p-6">
        <p className="text-sm text-[var(--destructive)]" role="alert">
          {error ?? "Evento não encontrado."}
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-4 pb-10 sm:p-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold">{showcase.title}</h1>
        <p className="text-sm text-[var(--muted)]">
          {POLL_EVENT_STATUS_LABEL[showcase.status]}
        </p>
        {showcase.description ? (
          <p className="text-[var(--foreground)]">{showcase.description}</p>
        ) : null}
      </header>

      {showcase.status === "completed" ? (
        <section className="space-y-6" aria-labelledby="event-results-heading">
          <h2 id="event-results-heading" className="text-lg font-semibold">
            Resultados do evento
          </h2>
          {showcase.pollResults.map((entry) =>
            entry.results ? (
              <EventPollBlock key={entry.pollId} entry={entry} />
            ) : null,
          )}
        </section>
      ) : (
        <ul className="space-y-3">
          {showcase.pollResults.map((entry) => {
            const canOpen =
              entry.status === "published" ||
              entry.status === "results_revealed";
            if (canOpen) {
              return (
                <li key={entry.pollId}>
                  <Link
                    href={`/enquetes/${entry.pollId}`}
                    className="flex min-h-11 flex-col gap-1 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 hover:border-[var(--primary)]"
                  >
                    <span className="text-xs text-[var(--muted)]">
                      {POLL_STATUS_LABEL[entry.status as PollStatus]}
                    </span>
                    <span className="font-semibold">{entry.question}</span>
                    {entry.responseRequired === false ? (
                      <span className="text-xs text-[var(--muted)]">Opcional</span>
                    ) : null}
                  </Link>
                </li>
              );
            }
            return (
              <li key={entry.pollId}>
                <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 text-sm text-[var(--muted)]">
                  <p className="font-medium text-[var(--foreground)]">
                    {entry.question}
                  </p>
                  <p className="mt-1">Ainda não publicada.</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}

function EventPollBlock({
  entry,
}: {
  entry: {
    pollId: number;
    question: string;
    results?: Parameters<typeof PollResultsBlock>[0]["results"];
  };
}) {
  return (
    <div className="space-y-3 rounded-xl border border-[var(--border)] p-4">
      <h3 className="font-semibold">{entry.question}</h3>
      {entry.results ? <PollResultsBlock results={entry.results} /> : null}
    </div>
  );
}