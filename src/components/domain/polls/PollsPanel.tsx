"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { MusicLoader } from "@/components/MusicLoader";
import { IconSelect } from "@/components/shared/IconSelect";
import { useAuth } from "@/contexts/AuthContext";
import { can } from "@/core/auth/permissions";
import { listPollEvents } from "@/domains/polls/eventApi";
import {
  agendaTitleForPollEvent,
  filterPollEventsByAgenda,
  pollAgendaFilterOptions,
} from "@/domains/polls/agendaEventFilter";
import { POLL_EVENT_STATUS_LABEL } from "@/domains/polls/eventTypes";
import { pollEventShowsResultsPanel } from "@/domains/polls/pollResultsView";
import type { PollEventSummary } from "@/domains/polls/eventTypes";
import { userFacingError } from "@/lib/userMessages";

import Link from "next/link";

import { PollEventResultsPanel } from "./PollEventResultsPanel";

export function PollsPanel() {
  const { roles, permissions } = useAuth();
  const canCreate = can(roles, "polls", "create", permissions);

  const [events, setEvents] = useState<PollEventSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [agendaFilter, setAgendaFilter] = useState("");
  const [resultsPanel, setResultsPanel] = useState<{
    id: number;
    title: string;
  } | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const eventRows = await listPollEvents();
      setEvents(eventRows);
      setError(null);
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível carregar as enquetes."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const agendaOptions = useMemo(
    () => pollAgendaFilterOptions(events),
    [events],
  );
  const filteredEvents = useMemo(
    () => filterPollEventsByAgenda(events, agendaFilter || "all"),
    [agendaFilter, events],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-end">
          <div className="min-w-[12rem] max-w-md flex-1">
            <IconSelect
              id="poll-agenda-filter"
              label="Evento da agenda"
              value={agendaFilter}
              onChange={setAgendaFilter}
              options={agendaOptions}
              expandMenuToContent
              wrapOptionLabels
            />
          </div>
        </div>
        {canCreate ? (
          <Link
            href="/gestao/secretaria/enquetes/eventos/novo"
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-foreground)]"
          >
            Nova enquete
          </Link>
        ) : null}
      </div>

      {loading ? <MusicLoader label="Carregando enquetes…" /> : null}

      {!loading && events.length > 0 ? (
        filteredEvents.length > 0 ? (
          <EventsTable
            events={filteredEvents}
            onViewResults={(row) =>
              setResultsPanel({ id: row.id, title: row.title })
            }
          />
        ) : (
          <p className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 text-sm text-[var(--muted)]">
            Nenhuma enquete para o filtro de agenda selecionado.
          </p>
        )
      ) : null}
      {error ? (
        <p className="text-sm text-[var(--destructive)]" role="alert">
          {error}
        </p>
      ) : null}

      {!loading && !error && events.length === 0 ? (
        <p className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 text-sm text-[var(--muted)]">
          Nenhuma enquete encontrada.
        </p>
      ) : null}

      <PollEventResultsPanel
        eventId={resultsPanel?.id ?? null}
        eventTitle={resultsPanel?.title ?? ""}
        open={resultsPanel != null}
        onClose={() => setResultsPanel(null)}
      />
    </div>
  );
}

function EventsTable({
  events,
  onViewResults,
}: {
  events: PollEventSummary[];
  onViewResults: (row: PollEventSummary) => void;
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
      <table className="min-w-full text-left text-sm">
        <thead className="bg-[var(--card)] text-[var(--muted)]">
          <tr>
            <th className="px-3 py-3 font-medium">Evento</th>
            <th className="px-3 py-3 font-medium">Agenda interna</th>
            <th className="px-3 py-3 font-medium">Status</th>
            <th className="px-3 py-3 font-medium">Perguntas</th>
            <th className="px-3 py-3 font-medium">Destinatários</th>
            <th className="px-3 py-3 font-medium">Ações</th>
          </tr>
        </thead>
        <tbody>
          {events.map((row) => (
            <tr key={row.id} className="border-t border-[var(--border)]">
              <td className="px-3 py-3 font-medium">{row.title}</td>
              <td className="px-3 py-3">
                {row.internalAgendaItemId ? (
                  <Link
                    href={`/gestao/secretaria/agenda-interna/${row.internalAgendaItemId}`}
                    className="text-[var(--primary)] underline-offset-2 hover:underline"
                  >
                    {agendaTitleForPollEvent(row)}
                  </Link>
                ) : (
                  "—"
                )}
              </td>
              <td className="px-3 py-3">
                {POLL_EVENT_STATUS_LABEL[row.status]}
              </td>
              <td className="px-3 py-3">{row.questionsCount}</td>
              <td className="px-3 py-3">{row.recipientCount || "—"}</td>
              <td className="px-3 py-3">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <Link
                    href={`/gestao/secretaria/enquetes/eventos/${row.id}`}
                    className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[var(--border)] px-3"
                  >
                    Abrir
                  </Link>
                  {pollEventShowsResultsPanel(row, true) ? (
                    <button
                      type="button"
                      className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[var(--border)] px-3 font-medium text-[var(--primary)]"
                      onClick={() => onViewResults(row)}
                    >
                      Ver resultados
                    </button>
                  ) : null}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
