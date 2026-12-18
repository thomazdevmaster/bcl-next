"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";

import { MusicLoader } from "@/components/MusicLoader";
import { DocumentPublishNotificationFields } from "@/components/domain/documents/DocumentPublishNotificationFields";
import { ConfirmationDialog } from "@/components/shared/ConfirmationDialog";
import { FormStageField } from "@/components/forms/FormStageField";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import { useAuth } from "@/contexts/AuthContext";
import { adminOverridesCatalogStatus, can } from "@/core/auth/permissions";
import { usePolling } from "@/hooks/usePolling";
import {
  cancelPollEvent,
  completePollEvent,
  deletePollEvent,
  getPollEvent,
  getPollEventLive,
  getPollEventParticipation,
  publishPollEventQuestionsDirect,
  setPollEventAudience,
  updatePollEvent,
} from "@/domains/polls/eventApi";
import {
  POLL_EVENT_STATUS_LABEL,
  type PollEventDetail,
  type PollEventLive,
  type PollParticipationView,
} from "@/domains/polls/eventTypes";
import {
  cancelPoll,
  deletePoll,
  getPoll,
  updateManyPollsSecretBallot,
} from "@/domains/polls/api";
import { nextPollQuestionTitle } from "@/domains/polls/nextQuestionTitle";
import {
  pollEventAudienceDefaultValues,
  pollEventAudienceFromSnapshot,
  pollEventAudienceSchema,
  toPollEventAudienceRequest,
  type PollEventAudienceFormValues,
} from "@/domains/polls/schemas/pollEventAudience.schema";
import {
  pollEventMetaSchema,
  type PollEventMetaFormValues,
} from "@/domains/polls/schemas/pollEventMeta.schema";
import {
  POLL_STATUS_LABEL,
  type PollRecord,
  type PollStatus,
} from "@/domains/polls/types";
import { userFacingError } from "@/lib/userMessages";

import { PollEventAudienceDialog } from "./PollEventAudienceDialog";
import { PollFormDialog } from "./PollFormDialog";
import { PollQuestionRowActions } from "./PollQuestionRowActions";
import {
  ResponsiveTabs,
  type ResponsiveTabOption,
} from "@/components/shared/ResponsiveTabs";

type PollEmbedTab = "pessoas" | "perguntas" | "resultados";

const POLL_EMBED_TAB_OPTIONS: ResponsiveTabOption<PollEmbedTab>[] = [
  {
    value: "pessoas",
    label: "Pessoas",
    icon: "group",
    tabId: "poll-embed-pessoas-tab",
    panelId: "poll-embed-pessoas-panel",
  },
  {
    value: "perguntas",
    label: "Perguntas",
    icon: "ballot",
    tabId: "poll-embed-perguntas-tab",
    panelId: "poll-embed-perguntas-panel",
  },
  {
    value: "resultados",
    label: "Resultados",
    icon: "monitoring",
    tabId: "poll-embed-resultados-tab",
    panelId: "poll-embed-resultados-panel",
  },
];

function formatDate(value: string | null | undefined): string {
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

export function PollEventWorkspace({
  eventId,
  embedded = false,
  onDeleted,
}: {
  eventId: number;
  embedded?: boolean;
  onDeleted?: () => void;
}) {
  const { roles, permissions } = useAuth();
  const canUpdate = can(roles, "polls", "update", permissions);
  const canDelete = can(roles, "polls", "delete", permissions);
  const allowStatusOverride = adminOverridesCatalogStatus(roles);

  const [event, setEvent] = useState<PollEventDetail | null>(null);
  const [live, setLive] = useState<PollEventLive | null>(null);
  const [participation, setParticipation] = useState<PollParticipationView | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<PollRecord | null>(null);
  const [audienceDialogOpen, setAudienceDialogOpen] = useState(false);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [publishBusy, setPublishBusy] = useState(false);
  const [editPollBusy, setEditPollBusy] = useState<number | null>(null);
  const [completeOpen, setCompleteOpen] = useState(false);
  const [completePending, setCompletePending] = useState(false);
  const [showParticipation, setShowParticipation] = useState(false);
  const [embedTab, setEmbedTab] = useState<PollEmbedTab>("perguntas");
  const [newQuestionTitle, setNewQuestionTitle] = useState("");
  const [deleting, setDeleting] = useState<PollRecord | null>(null);
  const [deletePending, setDeletePending] = useState(false);
  const [cancellingQuestion, setCancellingQuestion] = useState<PollRecord | null>(null);
  const [cancelQuestionPending, setCancelQuestionPending] = useState(false);
  const [deleteEventOpen, setDeleteEventOpen] = useState(false);
  const [deleteEventPending, setDeleteEventPending] = useState(false);
  const [cancelEventOpen, setCancelEventOpen] = useState(false);
  const [cancelEventPending, setCancelEventPending] = useState(false);
  const [rowPublishBusy, setRowPublishBusy] = useState<number | null>(null);

  const metaForm = useForm<PollEventMetaFormValues>({
    resolver: zodResolver(pollEventMetaSchema),
    defaultValues: { title: "", description: "", responseRequired: true },
  });

  const audienceForm = useForm<PollEventAudienceFormValues>({
    resolver: zodResolver(pollEventAudienceSchema),
    defaultValues: pollEventAudienceDefaultValues,
  });

  const load = useCallback(async () => {
    try {
      const detail = await getPollEvent(eventId);
      setEvent(detail);
      metaForm.reset({
        title: detail.title,
        description: detail.description ?? "",
        responseRequired: detail.responseRequired !== false,
      });
      audienceForm.reset(pollEventAudienceFromSnapshot(detail.audience));
      setError(null);
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível carregar o evento."));
    } finally {
      setLoading(false);
    }
  }, [eventId, metaForm, audienceForm]);

  useEffect(() => {
    void load();
  }, [load]);

  const pollLiveEnabled =
    event != null && (event.status === "active" || event.status === "draft");

  const refreshLive = useCallback(async () => {
    if (!pollLiveEnabled) return;
    try {
      const snapshot = await getPollEventLive(eventId);
      setLive(snapshot);
    } catch {
      // ignore polling errors
    }
  }, [eventId, pollLiveEnabled]);

  usePolling(() => void refreshLive(), { enabled: pollLiveEnabled });

  useEffect(() => {
    if (!showParticipation || !canUpdate) return;
    void getPollEventParticipation(eventId)
      .then(setParticipation)
      .catch(() => setParticipation(null));
  }, [showParticipation, eventId, canUpdate, live]);

  const toggleSelect = (pollId: number, checked: boolean) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (checked) next.add(pollId);
      else next.delete(pollId);
      return next;
    });
  };

  const selectedDraftIds = useMemo(() => {
    if (!event) return [];
    return [...selected].filter((id) => {
      const row = event.questions.find((item) => item.id === id);
      return row?.status === "draft";
    });
  }, [event, selected]);

  const applySecretBallotToSelected = async (secretBallot: boolean) => {
    if (!canUpdate || selectedDraftIds.length === 0) return;
    setBulkBusy(true);
    setError(null);
    try {
      await updateManyPollsSecretBallot(selectedDraftIds, secretBallot);
      await load();
    } catch (caught) {
      setError(
        userFacingError(
          caught,
          "Não foi possível atualizar a privacidade das selecionadas.",
        ),
      );
    } finally {
      setBulkBusy(false);
    }
  };

  const publishOneDraft = async (row: PollRecord) => {
    if (!event || !canUpdate) return;
    if (!event.hasAudience) {
      setError("Defina a audiência do evento antes de publicar.");
      setAudienceDialogOpen(true);
      return;
    }
    setRowPublishBusy(row.id);
    setError(null);
    try {
      const label = row.title?.trim() || `Pergunta #${row.id}`;
      await publishPollEventQuestionsDirect(eventId, [row.id], {
        title: label,
        body:
          row.question.trim() ||
          `Pergunta publicada em «${event.title}».`,
      });
      await load();
      setSelected((prev) => {
        const next = new Set(prev);
        next.delete(row.id);
        return next;
      });
      await refreshLive();
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível publicar."));
    } finally {
      setRowPublishBusy(null);
    }
  };

  const publishSelectedDrafts = async () => {
    if (!event || selectedDraftIds.length === 0 || !canUpdate) return;
    if (!event.hasAudience) {
      setError("Defina a audiência do evento antes de publicar.");
      setAudienceDialogOpen(true);
      return;
    }
    setPublishBusy(true);
    setError(null);
    try {
      await publishPollEventQuestionsDirect(eventId, selectedDraftIds, {
        title: "Nova votação",
        body: `Perguntas publicadas em «${event.title}».`,
      });
      await load();
      setSelected(new Set());
      await refreshLive();
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível publicar."));
    } finally {
      setPublishBusy(false);
    }
  };

  const openEditQuestion = async (row: PollRecord) => {
    setEditPollBusy(row.id);
    setError(null);
    try {
      const full = await getPoll(row.id);
      setEditing(full);
      setFormOpen(true);
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível carregar a pergunta."));
    } finally {
      setEditPollBusy(null);
    }
  };

  const saveMeta = metaForm.handleSubmit(async (values) => {
    if (!canUpdate || !event) return;
    try {
      const updated = await updatePollEvent(eventId, {
        title: values.title.trim(),
        description: values.description.trim() || undefined,
        responseRequired: values.responseRequired,
      });
      setEvent(updated);
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível salvar o evento."));
    }
  });

  const saveAudience = audienceForm.handleSubmit(async (values) => {
    if (!canUpdate) return;
    try {
      const updated = await setPollEventAudience(
        eventId,
        toPollEventAudienceRequest(values),
      );
      setEvent(updated);
      audienceForm.reset(pollEventAudienceFromSnapshot(updated.audience));
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível salvar a audiência."));
    }
  });

  if (loading) {
    return <MusicLoader label="Carregando evento…" />;
  }

  if (!event) {
    return (
      <p className="text-sm text-[var(--destructive)]" role="alert">
        {error ?? "Evento não encontrado."}
      </p>
    );
  }

  const eventStatusOpen =
    event.status !== "completed" && event.status !== "cancelled";
  const eventMutable = allowStatusOverride || eventStatusOpen;
  const eventDeletable =
    eventStatusOpen &&
    event.questions.every(
      (question) =>
        question.status === "draft" || question.respondedCount === 0,
    );
  const eventCancellable =
    eventStatusOpen &&
    (event.status === "active" ||
      event.questions.some((question) => question.status === "published"));

  return (
    <section className="mx-auto w-full space-y-6">
      <header className="space-y-2">
        {embedded ? null : (
        <Link
          href="/gestao/secretaria/enquetes"
          className="text-sm text-[var(--primary)] underline-offset-2 hover:underline"
        >
          ← Enquetes
        </Link>
        )}
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
          Evento · {POLL_EVENT_STATUS_LABEL[event.status]}
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">{event.title}</h1>
        {event.description ? (
          <p className="max-w-2xl text-[var(--muted)]">{event.description}</p>
        ) : null}
      </header>

      {error ? (
        <p className="text-sm text-[var(--destructive)]" role="alert">
          {error}
        </p>
      ) : null}

      {embedded ? (
        <ResponsiveTabs
          label="Enquete do item"
          variant="embedded"
          value={embedTab}
          onChange={setEmbedTab}
          options={POLL_EMBED_TAB_OPTIONS}
        >
          {null}
        </ResponsiveTabs>
      ) : null}

      {canUpdate && eventMutable && (!embedded || embedTab === "pessoas") ? (
        <FormProvider {...metaForm}>
          <form
            className="space-y-3 rounded-xl border border-[var(--border)] p-4"
            onSubmit={(e) => void saveMeta(e)}
          >
            <h2 className="text-lg font-semibold">Dados da enquete</h2>
            <FormStageField name="title" label="Título" type="text" />
            <FormStageField
              name="description"
              label="Descrição"
              type="textarea"
            />
            <IconCheckbox
              name="event-response-required"
              label="Participação obrigatória no evento"
              icon="how_to_vote"
              checked={metaForm.watch("responseRequired")}
              onChange={(value) =>
                metaForm.setValue("responseRequired", value, { shouldTouch: true })
              }
            />
            <p className="text-sm text-[var(--muted)]">
              Desmarcado: nenhuma pergunta deste evento gera pendência de voto.
              Perguntas individuais ainda podem exigir resposta quando o evento
              é obrigatório.
            </p>
            <button
              type="submit"
              className="min-h-11 rounded-xl border border-[var(--border)] px-4 font-medium"
            >
              Salvar dados
            </button>
          </form>
        </FormProvider>
      ) : null}

      {canUpdate && eventMutable && (!embedded || embedTab === "pessoas") ? (
        <div className="space-y-3 rounded-xl border border-[var(--border)] p-4">
          <h2 className="text-lg font-semibold">Audiência do evento</h2>
          <p className="text-sm text-[var(--muted)]">
            {event.hasAudience
              ? `${event.recipientCount} destinatário(s) definidos.`
              : "Defina quem pode votar em todas as perguntas deste evento."}
          </p>
          <FormProvider {...audienceForm}>
            <form className="space-y-4" noValidate onSubmit={(e) => void saveAudience(e)}>
              <DocumentPublishNotificationFields
                audienceOnly
                notificationEntityLabel="evento"
              />
              <button
                type="submit"
                className="min-h-11 rounded-xl bg-[var(--primary)] px-4 font-semibold text-[var(--primary-foreground)]"
              >
                Salvar audiência
              </button>
            </form>
          </FormProvider>
        </div>
      ) : null}

      {!embedded || embedTab === "perguntas" ? (
      <div className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-semibold">Perguntas</h2>
          {canUpdate && eventMutable ? (
            <button
              type="button"
              className="min-h-11 rounded-xl border border-[var(--border)] px-4 font-medium"
              onClick={() => {
                setEditing(null);
                setNewQuestionTitle(nextPollQuestionTitle(event.questions));
                setFormOpen(true);
              }}
            >
              Nova pergunta
            </button>
          ) : null}
        </div>

        <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-[var(--card)] text-[var(--muted)]">
              <tr>
                {canUpdate ? (
                  <th className="w-12 px-3 py-3" scope="col">
                    <span className="sr-only">Selecionar</span>
                  </th>
                ) : null}
                <th className="px-3 py-3">ID</th>
                <th className="px-3 py-3">Pergunta</th>
                <th className="px-3 py-3">Resposta</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Progresso</th>
                <th className="px-3 py-3">Ações</th>
              </tr>
            </thead>
            <tbody>
              {event.questions.map((row) => {
                const liveRow = live?.polls.find((p) => p.pollId === row.id);
                const progress = liveRow ?? {
                  votedCount: row.respondedCount,
                  recipientCount: row.recipientCount,
                  pendingCount: Math.max(
                    0,
                    row.recipientCount - row.respondedCount,
                  ),
                };
                return (
                  <tr key={row.id} className="border-t border-[var(--border)]">
                    {canUpdate ? (
                      <td className="px-3 py-3 align-top">
                        {row.status === "draft" ? (
                          <IconCheckbox
                            name={`select-${row.id}`}
                            label={`Selecionar pergunta ${row.id}`}
                            hideLabel
                            checked={selected.has(row.id)}
                            onChange={(value) => toggleSelect(row.id, value)}
                          />
                        ) : null}
                      </td>
                    ) : null}
                    <td className="whitespace-nowrap px-3 py-3 align-top font-mono text-xs text-[var(--muted)]">
                      #{row.id}
                    </td>
                    <td className="max-w-xs px-3 py-3 align-top">
                      <p className="font-medium">{row.question}</p>
                      {row.title?.trim() ? (
                        <p className="text-xs text-[var(--muted)]">
                          {row.title.trim()}
                        </p>
                      ) : null}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 align-top">
                      {row.secretBallot ? "Secreta" : "Pública"}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 align-top">
                      {POLL_STATUS_LABEL[row.status as PollStatus]}
                    </td>
                    <td className="px-3 py-3 align-top">
                      {row.status !== "draft" ? (
                        <>
                          {progress.votedCount}/{progress.recipientCount || "—"}
                          {" · "}
                          {progress.pendingCount} pendente
                          {progress.pendingCount === 1 ? "" : "s"}
                        </>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-3 py-3 align-top">
                      <PollQuestionRowActions
                        record={row}
                        canUpdate={canUpdate}
                        allowStatusOverride={allowStatusOverride}
                        editBusy={editPollBusy === row.id}
                        publishBusy={rowPublishBusy === row.id}
                        onEdit={(record) => void openEditQuestion(record)}
                        onPublish={(record) => void publishOneDraft(record)}
                        onDelete={setDeleting}
                        onCancel={setCancellingQuestion}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {canUpdate && selectedDraftIds.length > 0 ? (
          <div className="flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
            <p className="text-sm font-medium">
              {selectedDraftIds.length} pergunta(s) selecionada(s):{" "}
              <span className="font-mono text-[var(--muted)]">
                {selectedDraftIds
                  .map((id) => {
                    const row = event.questions.find((item) => item.id === id);
                    const privacy = row?.secretBallot ? "secreta" : "pública";
                    return `#${id} (${privacy})`;
                  })
                  .join(", ")}
              </span>
            </p>
            <p className="text-sm text-[var(--muted)]">
              Ajuste voto público ou secreto por seleção; a publicação usa a
              audiência do evento e notificação padrão, sem abrir outro passo.
            </p>
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <button
                type="button"
                disabled={bulkBusy}
                className="min-h-11 rounded-xl border border-[var(--border)] px-4 font-medium disabled:opacity-60"
                onClick={() => void applySecretBallotToSelected(false)}
              >
                Voto público
              </button>
              <button
                type="button"
                disabled={bulkBusy}
                className="min-h-11 rounded-xl border border-[var(--border)] px-4 font-medium disabled:opacity-60"
                onClick={() => void applySecretBallotToSelected(true)}
              >
                Voto secreto
              </button>
              <button
                type="button"
                className="min-h-11 rounded-xl border border-[var(--border)] px-4 font-medium"
                onClick={() => setAudienceDialogOpen(true)}
              >
                Pessoas
              </button>
              <button
                type="button"
                disabled={bulkBusy || publishBusy}
                className="min-h-11 rounded-xl bg-[var(--primary)] px-4 font-semibold text-[var(--primary-foreground)] disabled:opacity-60"
                onClick={() => void publishSelectedDrafts()}
              >
                {publishBusy ? "Publicando…" : "Publicar selecionadas"}
              </button>
            </div>
          </div>
        ) : null}
      </div>
      ) : null}

      {live && eventMutable && event.status !== "cancelled" && (!embedded || embedTab === "resultados") ? (
        <div className="space-y-3 rounded-xl border border-[var(--border)] p-4">
          <h2 className="text-lg font-semibold">Painel ao vivo</h2>
          <p className="text-sm text-[var(--muted)]">
            Atualiza automaticamente a cada poucos segundos.
          </p>
          <ul className="grid gap-3 sm:grid-cols-2">
            {live.polls.map((item) => (
              <li
                key={item.pollId}
                className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-3"
              >
                <p className="text-sm font-medium">Pergunta #{item.pollId}</p>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--border)]">
                  <div
                    className="h-full bg-[var(--primary)]"
                    style={{
                      width: `${
                        item.recipientCount > 0
                          ? Math.round(
                              (item.votedCount / item.recipientCount) * 100,
                            )
                          : 0
                      }%`,
                    }}
                  />
                </div>
                <p className="mt-2 text-xs text-[var(--muted)]">
                  {item.votedCount} votos · {item.pendingCount} pendente
                  {item.pendingCount === 1 ? "" : "s"} · {item.abstainedCount}{" "}
                  abstenção(ões)
                </p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {canUpdate ? (
        <div className="space-y-3">
          <button
            type="button"
            className="min-h-11 w-full rounded-xl border border-[var(--border)] font-medium sm:w-auto sm:px-4"
            onClick={() => setShowParticipation((value) => !value)}
          >
            {showParticipation ? "Ocultar participantes" : "Ver participantes"}
          </button>
          {showParticipation && participation && "polls" in participation ? (
            <div className="space-y-4">
              {participation.polls.map((block) => (
                <ParticipationBlock key={block.pollId} block={block} />
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      {canUpdate && eventMutable ? (
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          {event.status === "active" ? (
            <button
              type="button"
              className="min-h-11 rounded-xl border border-[var(--border)] px-4 font-medium"
              onClick={() => setCompleteOpen(true)}
            >
              Encerrar enquete
            </button>
          ) : null}
          {eventCancellable ? (
            <button
              type="button"
              className="min-h-11 rounded-xl border border-[var(--destructive)] px-4 text-[var(--destructive)]"
              onClick={() => setCancelEventOpen(true)}
            >
              Cancelar enquete
            </button>
          ) : null}
          {canDelete && eventDeletable ? (
            <button
              type="button"
              className="min-h-11 rounded-xl border border-[var(--destructive)] px-4 text-[var(--destructive)]"
              onClick={() => setDeleteEventOpen(true)}
            >
              Excluir enquete
            </button>
          ) : null}
        </div>
      ) : null}

      <PollFormDialog
        open={formOpen}
        editing={editing}
        eventId={eventId}
        initialTitle={editing ? undefined : newQuestionTitle}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSaved={async () => {
          await load();
          setSelected(new Set());
        }}
      />

      <PollEventAudienceDialog
        eventId={eventId}
        open={audienceDialogOpen}
        selectedCount={selectedDraftIds.length}
        initialValues={event.audience}
        onClose={() => setAudienceDialogOpen(false)}
        onSaved={load}
      />

      <ConfirmationDialog
        open={deleting != null}
        title="Remover pergunta?"
        description="Só é possível remover perguntas sem progresso (sem votos). Esta ação não pode ser desfeita."
        confirmLabel={deletePending ? "Removendo…" : "Remover"}
        busy={deletePending}
        danger
        onClose={() => setDeleting(null)}
        onConfirm={async () => {
          if (!deleting) return;
          setDeletePending(true);
          setError(null);
          try {
            await deletePoll(deleting.id);
            setDeleting(null);
            await load();
            setSelected((prev) => {
              const next = new Set(prev);
              next.delete(deleting.id);
              return next;
            });
          } catch (caught) {
            setError(userFacingError(caught, "Não foi possível remover."));
          } finally {
            setDeletePending(false);
          }
        }}
      />

      <ConfirmationDialog
        open={cancellingQuestion != null}
        title="Cancelar pergunta?"
        description="A pergunta deixa de aceitar novos votos e permanece no histórico como cancelada."
        confirmLabel={cancelQuestionPending ? "Cancelando…" : "Cancelar pergunta"}
        busy={cancelQuestionPending}
        danger
        onClose={() => setCancellingQuestion(null)}
        onConfirm={async () => {
          if (!cancellingQuestion) return;
          setCancelQuestionPending(true);
          setError(null);
          try {
            await cancelPoll(cancellingQuestion.id);
            setCancellingQuestion(null);
            await load();
          } catch (caught) {
            setError(userFacingError(caught, "Não foi possível cancelar a pergunta."));
          } finally {
            setCancelQuestionPending(false);
          }
        }}
      />

      <ConfirmationDialog
        open={deleteEventOpen}
        title="Excluir enquete?"
        description="Remove a enquete e as perguntas sem progresso. Esta ação não pode ser desfeita."
        confirmLabel={deleteEventPending ? "Excluindo…" : "Excluir"}
        busy={deleteEventPending}
        danger
        onClose={() => setDeleteEventOpen(false)}
        onConfirm={async () => {
          setDeleteEventPending(true);
          setError(null);
          try {
            await deletePollEvent(eventId);
            setDeleteEventOpen(false);
            if (onDeleted) {
              onDeleted();
            } else if (!embedded) {
              window.location.assign("/gestao/secretaria/enquetes");
            }
          } catch (caught) {
            setError(userFacingError(caught, "Não foi possível excluir a enquete."));
          } finally {
            setDeleteEventPending(false);
          }
        }}
      />

      <ConfirmationDialog
        open={cancelEventOpen}
        title="Cancelar enquete?"
        description="A enquete deixa de aceitar novos votos. Perguntas publicadas passam a canceladas."
        confirmLabel={cancelEventPending ? "Cancelando…" : "Cancelar enquete"}
        busy={cancelEventPending}
        danger
        onClose={() => setCancelEventOpen(false)}
        onConfirm={async () => {
          setCancelEventPending(true);
          setError(null);
          try {
            const updated = await cancelPollEvent(eventId);
            setEvent(updated);
            setCancelEventOpen(false);
          } catch (caught) {
            setError(userFacingError(caught, "Não foi possível cancelar a enquete."));
          } finally {
            setCancelEventPending(false);
          }
        }}
      />

      <ConfirmationDialog
        open={completeOpen}
        title="Encerrar evento?"
        description="O evento ficará somente leitura com resultados consolidados."
        confirmLabel={completePending ? "Encerrando…" : "Encerrar"}
        busy={completePending}
        onConfirm={async () => {
          setCompletePending(true);
          try {
            const updated = await completePollEvent(eventId);
            setEvent(updated);
            setCompleteOpen(false);
          } catch (caught) {
            setError(userFacingError(caught, "Não foi possível encerrar."));
          } finally {
            setCompletePending(false);
          }
        }}
        onClose={() => setCompleteOpen(false)}
      />
    </section>
  );
}

function ParticipationBlock({
  block,
}: {
  block: {
    pollId: number;
    question: string;
    recipients: Array<{
      userId: number;
      displayName: string;
      status: string;
      votedAt?: string;
    }>;
  };
}) {
  return (
    <div className="rounded-xl border border-[var(--border)] p-4">
      <h3 className="font-medium">{block.question}</h3>
      <ul className="mt-3 divide-y divide-[var(--border)] text-sm">
        {block.recipients.map((person) => (
          <li key={person.userId} className="flex flex-col gap-1 py-2 sm:flex-row sm:justify-between">
            <span>{person.displayName}</span>
            <span className="text-[var(--muted)]">
              {person.status === "pending"
                ? "Pendente"
                : person.status === "abstained"
                  ? `Abstenção · ${formatDate(person.votedAt ?? null)}`
                  : `Votou · ${formatDate(person.votedAt ?? null)}`}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}