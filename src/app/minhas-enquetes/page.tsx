"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { MusicLoader } from "@/components/MusicLoader";
import { useAuth } from "@/contexts/AuthContext";
import { listMyPollsGrouped } from "@/domains/polls/eventApi";
import { POLL_EVENT_STATUS_LABEL } from "@/domains/polls/eventTypes";
import type { PollEventParticipationState } from "@/domains/polls/eventTypes";
import { PollEventResultsPanel } from "@/components/domain/polls/PollEventResultsPanel";
import { pollEventShowsResultsPanel } from "@/domains/polls/pollResultsView";
import { userFacingError } from "@/lib/userMessages";

export default function MinhasEnquetesPage() {
  const { isHydrated, isLoggedIn } = useAuth();
  const [events, setEvents] = useState<
    Awaited<ReturnType<typeof listMyPollsGrouped>>["events"]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [resultsPanel, setResultsPanel] = useState<{
    id: number;
    title: string;
  } | null>(null);

  useEffect(() => {
    if (!isHydrated) return;
    if (!isLoggedIn) {
      setLoading(false);
      setError("Faça login para ver suas enquetes.");
      return;
    }
    let active = true;
    setLoading(true);
    void listMyPollsGrouped()
      .then((response) => {
        if (!active) return;
        setEvents(response.events);
        setError(null);
      })
      .catch((caught) => {
        if (!active) return;
        setError(
          userFacingError(caught, "Não foi possível carregar as enquetes."),
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isHydrated, isLoggedIn]);

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-4 pb-10 sm:p-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold text-[var(--foreground)]">
          Enquetes
        </h1>
        <p className="text-sm text-[var(--muted)]">
          Votações em que você foi convidado a participar.
        </p>
      </header>

      {loading ? <MusicLoader label="Carregando enquetes…" /> : null}
      {error ? (
        <p className="text-sm text-[var(--destructive)]" role="alert">
          {error}
        </p>
      ) : null}

      {!loading && !error && events.length === 0 ? (
        <p
          className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 text-sm text-[var(--muted)]"
          role="status"
        >
          Você não tem enquetes no momento.
        </p>
      ) : null}

      {!loading && !error && events.length > 0 ? (
        <ul className="space-y-4">
          {events.map((event) => (
            <li
              key={event.eventId}
              className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <Link
                  href={`/enquetes/eventos/${event.eventId}`}
                  className="min-w-0 flex-1 hover:opacity-90"
                >
                  <span className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
                    {POLL_EVENT_STATUS_LABEL[event.status]}
                    {event.participationState
                      ? ` · ${participationLabel(event.participationState)}`
                      : ""}
                    {" · "}
                    {event.answeredCount ?? event.votedCount}/
                    {event.questionsCount} perguntas
                  </span>
                  <span className="mt-1 block text-lg font-semibold">
                    {event.title}
                  </span>
                  {event.description ? (
                    <span className="mt-1 block text-sm text-[var(--muted)] line-clamp-2">
                      {event.description}
                    </span>
                  ) : null}
                </Link>
                {pollEventShowsResultsPanel(event) ? (
                  <button
                    type="button"
                    className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] px-4 text-sm font-medium text-[var(--primary)]"
                    onClick={() =>
                      setResultsPanel({
                        id: event.eventId,
                        title: event.title,
                      })
                    }
                  >
                    Ver resultados
                  </button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      <PollEventResultsPanel
        eventId={resultsPanel?.id ?? null}
        eventTitle={resultsPanel?.title ?? ""}
        open={resultsPanel != null}
        onClose={() => setResultsPanel(null)}
        highlightMine
      />
    </main>
  );
}

function participationLabel(state: PollEventParticipationState): string {
  switch (state) {
    case "not_started":
      return "Não iniciada";
    case "draft":
      return "Rascunho salvo";
    case "submitted":
      return "Votos enviados";
    case "closed":
      return "Encerrada";
    default:
      return state;
  }
}