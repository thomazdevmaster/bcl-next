"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { MusicLoader } from "@/components/MusicLoader";
import { ConfirmationDialog } from "@/components/shared/ConfirmationDialog";
import { IconSelect } from "@/components/shared/IconSelect";
import { useAuth } from "@/contexts/AuthContext";
import { adminOverridesCatalogStatus, can } from "@/core/auth/permissions";
import {
  listPollEvents,
  migratePollEventBundle,
} from "@/domains/polls/eventApi";
import {
  agendaTitleForPollEvent,
  filterPollEventsByAgenda,
  pollAgendaFilterOptions,
} from "@/domains/polls/agendaEventFilter";
import { POLL_EVENT_STATUS_LABEL } from "@/domains/polls/eventTypes";
import {
  deletePoll,
  getPoll,
  getPollResults,
  listPolls,
} from "@/domains/polls/api";
import {
  POLL_STATUS_LABEL,
  type PollRecord,
  type PollResults,
  type PollStatus,
} from "@/domains/polls/types";
import { userFacingError } from "@/lib/userMessages";

import Link from "next/link";

import { PollFormDialog } from "./PollFormDialog";
import { PollPublishDialog } from "./PollPublishDialog";
import { PollRevealDialog } from "./PollRevealDialog";
import { PollResultsBlock } from "./PollResultsBlock";
import type { PollEventSummary } from "@/domains/polls/eventTypes";

const STATUS_FILTER_OPTIONS = [
  { value: "", label: "Todos os status", icon: "filter_list" },
  { value: "draft", label: POLL_STATUS_LABEL.draft, icon: "edit_note" },
  { value: "published", label: POLL_STATUS_LABEL.published, icon: "how_to_vote" },
  {
    value: "results_revealed",
    label: POLL_STATUS_LABEL.results_revealed,
    icon: "leaderboard",
  },
  {
    value: "cancelled",
    label: POLL_STATUS_LABEL.cancelled,
    icon: "cancel",
  },
];

function formatDate(value: string | null): string {
  if (!value) return "—";
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(value));
  } catch {
    return value;
  }
}

export function PollsPanel() {
  const { roles, permissions } = useAuth();
  const canCreate = can(roles, "polls", "create", permissions);
  const canUpdate = can(roles, "polls", "update", permissions);
  const canDelete = can(roles, "polls", "delete", permissions);
  const allowStatusOverride = adminOverridesCatalogStatus(roles);

  const [events, setEvents] = useState<PollEventSummary[]>([]);
  const [polls, setPolls] = useState<PollRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [agendaFilter, setAgendaFilter] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<PollRecord | null>(null);
  const [publishing, setPublishing] = useState<PollRecord | null>(null);
  const [deleting, setDeleting] = useState<PollRecord | null>(null);
  const [deletePending, setDeletePending] = useState(false);
  const [revealing, setRevealing] = useState<PollRecord | null>(null);
  const [results, setResults] = useState<PollResults | null>(null);
  const [resultsPoll, setResultsPoll] = useState<PollRecord | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const [eventRows, rows] = await Promise.all([
        listPollEvents(),
        listPolls(statusFilter || undefined, { standalone: true }),
      ]);
      setEvents(eventRows);
      setPolls(rows);
      setError(null);
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível carregar as enquetes."));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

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

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = async (row: PollRecord) => {
    try {
      const full = await getPoll(row.id);
      setEditing(full);
      setFormOpen(true);
    } catch {
      setEditing(row);
      setFormOpen(true);
    }
  };

  const openResults = async (row: PollRecord) => {
    try {
      const data = await getPollResults(row.id);
      setResults(data);
      setResultsPoll(row);
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível carregar os resultados."));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-end">
          <div className="min-w-[12rem] max-w-xs flex-1">
            <IconSelect
              id="poll-status-filter"
              label="Status"
              value={statusFilter}
              onChange={setStatusFilter}
              options={STATUS_FILTER_OPTIONS}
            />
          </div>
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
          <button
            type="button"
            className="min-h-11 rounded-xl bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-foreground)]"
            onClick={openCreate}
          >
            Enquete avulsa
          </button>
        ) : null}
      </div>

      {!loading && events.length > 0 ? (
        filteredEvents.length > 0 ? (
          <EventsTable events={filteredEvents} />
        ) : (
          <p className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 text-sm text-[var(--muted)]">
            Nenhuma enquete de evento para o filtro de agenda selecionado.
          </p>
        )
      ) : null}

      <h2 className="text-lg font-semibold">Enquetes avulsas</h2>

      {loading ? <MusicLoader label="Carregando enquetes…" /> : null}
      {error ? (
        <p className="text-sm text-[var(--destructive)]" role="alert">
          {error}
        </p>
      ) : null}

      {!loading && !error && polls.length === 0 ? (
        <p className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 text-sm text-[var(--muted)]">
          Nenhuma enquete encontrada.
        </p>
      ) : null}

      {!loading && polls.length > 0 ? (
        <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-[var(--card)] text-[var(--muted)]">
              <tr>
                <th className="px-3 py-3 font-medium">ID</th>
                <th className="px-3 py-3 font-medium">Pergunta</th>
                <th className="px-3 py-3 font-medium">Status</th>
                <th className="px-3 py-3 font-medium">Respostas</th>
                <th className="px-3 py-3 font-medium">Atualizado</th>
                <th className="px-3 py-3 font-medium">Ações</th>
              </tr>
            </thead>
            <tbody>
              {polls.map((row) => (
                <tr key={row.id} className="border-t border-[var(--border)]">
                  <td className="px-3 py-3 align-top font-mono text-xs text-[var(--muted)]">
                    #{row.id}
                  </td>
                  <td className="max-w-xs px-3 py-3 align-top">
                    <p className="font-medium text-[var(--foreground)]">
                      {row.title?.trim() || `Enquete #${row.id}`}
                    </p>
                    <p className="mt-1 text-[var(--muted)] line-clamp-2">
                      {row.question}
                    </p>
                  </td>
                  <td className="px-3 py-3 align-top">
                    {POLL_STATUS_LABEL[row.status as PollStatus]}
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      {row.secretBallot ? "Secreta" : "Pública"}
                    </p>
                  </td>
                  <td className="px-3 py-3 align-top">
                    {row.respondedCount}/{row.recipientCount || "—"}
                  </td>
                  <td className="px-3 py-3 align-top whitespace-nowrap">
                    {formatDate(row.updatedAt)}
                  </td>
                  <td className="px-3 py-3 align-top">
                    <div className="flex min-w-[10rem] flex-col gap-2">
                      {canUpdate &&
                      (row.status === "draft" || allowStatusOverride) ? (
                        <button
                          type="button"
                          className="min-h-11 rounded-lg border border-[var(--border)] px-3 text-left"
                          onClick={() => void openEdit(row)}
                        >
                          Editar
                        </button>
                      ) : null}
                      {row.status === "draft" && canUpdate ? (
                        <button
                          type="button"
                          className="min-h-11 rounded-lg bg-[var(--primary)] px-3 text-left font-medium text-[var(--primary-foreground)]"
                          onClick={() => setPublishing(row)}
                        >
                          Publicar
                        </button>
                      ) : null}
                      {row.status === "published" && canUpdate ? (
                        <button
                          type="button"
                          className="min-h-11 rounded-lg border border-[var(--border)] px-3 text-left"
                          onClick={() => setRevealing(row)}
                        >
                          Revelar resultados
                        </button>
                      ) : null}
                      {(row.status === "published" ||
                        row.status === "results_revealed") &&
                      can(roles, "polls", "read", permissions) ? (
                        <button
                          type="button"
                          className="min-h-11 rounded-lg border border-[var(--border)] px-3 text-left"
                          onClick={() => void openResults(row)}
                        >
                          Ver resultados
                        </button>
                      ) : null}
                      {row.status === "draft" && canDelete ? (
                        <button
                          type="button"
                          className="min-h-11 rounded-lg px-3 text-left text-[var(--destructive)]"
                          onClick={() => setDeleting(row)}
                        >
                          Excluir
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      <PollFormDialog
        open={formOpen}
        editing={editing}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSaved={reload}
      />

      <PollPublishDialog
        record={publishing}
        onClose={() => setPublishing(null)}
        onPublished={reload}
      />

      <ConfirmationDialog
        open={deleting != null}
        title="Excluir enquete?"
        description="Só rascunhos podem ser removidos. Esta ação não pode ser desfeita."
        confirmLabel={deletePending ? "Excluindo…" : "Excluir"}
        busy={deletePending}
        danger
        onConfirm={async () => {
          if (!deleting) return;
          setDeletePending(true);
          try {
            await deletePoll(deleting.id);
            setDeleting(null);
            await reload();
          } catch (caught) {
            setError(userFacingError(caught, "Não foi possível excluir."));
          } finally {
            setDeletePending(false);
          }
        }}
        onClose={() => setDeleting(null)}
      />

      <PollRevealDialog
        record={revealing}
        onClose={() => setRevealing(null)}
        onRevealed={reload}
      />

      {results && resultsPoll ? (
        <EntityResultsOverlay
          poll={resultsPoll}
          results={results}
          onClose={() => {
            setResults(null);
            setResultsPoll(null);
          }}
        />
      ) : null}

      {canUpdate ? (
        <MigrateBundleSection
          onError={(message) => setError(message)}
          onDone={reload}
        />
      ) : null}
    </div>
  );
}

function EntityResultsOverlay({
  poll,
  results,
  onClose,
}: {
  poll: PollRecord;
  results: PollResults;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="poll-results-title"
    >
      <div className="max-h-[85dvh] w-full max-w-lg overflow-y-auto rounded-2xl bg-[var(--background)] p-5 shadow-lg">
        <h2 id="poll-results-title" className="text-lg font-semibold">
          Resultados — {poll.title?.trim() || poll.question}
        </h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          {results.respondedCount} de {results.recipientCount} responderam
          {results.managementPreview ? " (prévia da gestão)" : ""}
        </p>
        <div className="mt-4">
          <PollResultsBlock results={results} />
        </div>
        <button
          type="button"
          className="mt-6 min-h-11 w-full rounded-xl border border-[var(--border)] font-medium"
          onClick={onClose}
        >
          Fechar
        </button>
      </div>
    </div>
  );
}

function EventsTable({ events }: { events: PollEventSummary[] }) {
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
                <Link
                  href={`/gestao/secretaria/enquetes/eventos/${row.id}`}
                  className="inline-flex min-h-11 items-center rounded-lg border border-[var(--border)] px-3"
                >
                  Abrir
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function MigrateBundleSection({
  onError,
  onDone,
}: {
  onError: (message: string) => void;
  onDone: () => void | Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [idsRaw, setIdsRaw] = useState("");
  const [pending, setPending] = useState(false);

  return (
    <div className="rounded-xl border border-dashed border-[var(--border)] p-4 text-sm">
      <p className="font-medium">Agrupar enquetes existentes (migração)</p>
      <p className="mt-1 text-[var(--muted)]">
        Informe os IDs das enquetes separados por vírgula para criar o evento da
        reunião 08/12/2026.
      </p>
      <button
        type="button"
        className="mt-3 min-h-11 rounded-lg border border-[var(--border)] px-3"
        onClick={() => setOpen((value) => !value)}
      >
        {open ? "Fechar" : "Agrupar enquetes"}
      </button>
      {open ? (
        <form
          className="mt-3 space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            const pollIds = idsRaw
              .split(/[\s,]+/)
              .map((value) => Number(value.trim()))
              .filter((id) => Number.isFinite(id) && id > 0);
            if (pollIds.length === 0) {
              onError("Informe ao menos um ID de enquete.");
              return;
            }
            void (async () => {
              setPending(true);
              try {
                await migratePollEventBundle({
                  title: "Reunião Extraordinária 08/12/2026",
                  description:
                    "Evento de votação da reunião extraordinária de 08/12/2026.",
                  pollIds,
                });
                setOpen(false);
                setIdsRaw("");
                await onDone();
              } catch (caught) {
                onError(userFacingError(caught, "Falha ao agrupar."));
              } finally {
                setPending(false);
              }
            })();
          }}
        >
          <label className="block">
            <span className="text-[var(--muted)]">IDs das enquetes</span>
            <input
              className="mt-1 min-h-11 w-full rounded-lg border border-[var(--border)] bg-transparent px-3"
              value={idsRaw}
              onChange={(event) => setIdsRaw(event.target.value)}
              placeholder="12, 13, 14…"
            />
          </label>
          <button
            type="submit"
            disabled={pending}
            className="min-h-11 rounded-lg bg-[var(--primary)] px-4 font-semibold text-[var(--primary-foreground)] disabled:opacity-60"
          >
            {pending ? "Agrupando…" : "Executar migração"}
          </button>
        </form>
      ) : null}
    </div>
  );
}