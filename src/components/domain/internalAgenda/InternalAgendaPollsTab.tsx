"use client";

import { useCallback, useEffect, useState } from "react";

import { MusicLoader } from "@/components/MusicLoader";
import { PollEventWorkspace } from "@/components/domain/polls/PollEventWorkspace";
import { updateInternalAgendaItem } from "@/domains/internalAgenda/api";
import type { InternalAgendaItemDetail } from "@/domains/internalAgenda/types";
import { listPollEvents } from "@/domains/polls/eventApi";
import {
  POLL_EVENT_STATUS_LABEL,
  type PollEventSummary,
} from "@/domains/polls/eventTypes";
import { userFacingError } from "@/lib/userMessages";

import { InternalAgendaCreatePollEventDialog } from "./InternalAgendaCreatePollEventDialog";
import { InternalAgendaSkipStepCheckbox } from "./InternalAgendaSkipStepCheckbox";
import { InternalAgendaTabFooter } from "./InternalAgendaTabFooter";

type Props = {
  itemId: number;
  item: InternalAgendaItemDetail;
  canUpdate: boolean;
  onBack: () => void;
  onCancel: () => void;
  onSaveDraftClose: () => void;
  onAdvance: () => void;
  onItemUpdated: (item: InternalAgendaItemDetail) => void;
};

export function InternalAgendaPollsTab({
  itemId,
  item,
  canUpdate,
  onBack,
  onCancel,
  onSaveDraftClose,
  onAdvance,
  onItemUpdated,
}: Props) {
  const [pollEvents, setPollEvents] = useState<PollEventSummary[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const rows = await listPollEvents(itemId);
      setPollEvents(rows);
      setSelectedEventId((current) => {
        if (current != null && rows.some((row) => row.id === current)) {
          return current;
        }
        return rows[0]?.id ?? null;
      });
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível carregar as enquetes."));
    } finally {
      setLoading(false);
    }
  }, [itemId]);

  useEffect(() => {
    void load();
  }, [load]);

  const persistSkip = async (pollsSkipped: boolean) => {
    if (!canUpdate) return;
    setBusy(true);
    setError(null);
    try {
      const updated = await updateInternalAgendaItem(itemId, { pollsSkipped });
      onItemUpdated(updated);
    } catch (caught) {
      setError(
        userFacingError(caught, "Não foi possível atualizar a opção de envio."),
      );
    } finally {
      setBusy(false);
    }
  };

  const defaultCreateTitle =
    pollEvents.length === 0
      ? item.title.trim() || "Enquete"
      : `${item.title.trim() || "Enquete"} — Enquete ${pollEvents.length + 1}`;

  return (
    <div className="space-y-4">
      {canUpdate ? (
        <InternalAgendaSkipStepCheckbox
          checked={Boolean(item.pollsSkipped)}
          disabled={busy || pollEvents.length > 0}
          label="Não enviar enquete"
          onChange={(checked) => void persistSkip(checked)}
        />
      ) : null}

      {error ? (
        <p className="text-sm text-[var(--danger)]" role="alert">
          {error}
        </p>
      ) : null}

      {canUpdate && !item.pollsSkipped ? (
        <button
          type="button"
          className="btn-primary min-h-11 px-4"
          disabled={busy}
          onClick={() => setCreateOpen(true)}
        >
          {pollEvents.length > 0
            ? "Criar outra enquete"
            : "Criar enquete para este item"}
        </button>
      ) : null}

      {item.pollsSkipped && pollEvents.length === 0 ? (
        <p className="text-sm text-[var(--muted)]">
          Etapa marcada como não enviar. Você pode avançar sem criar enquete.
        </p>
      ) : null}

      {loading ? (
        <MusicLoader label="Carregando enquetes…" />
      ) : pollEvents.length > 0 ? (
        <div className="space-y-4">
          <div
            className="flex flex-col gap-2"
            role="list"
            aria-label="Enquetes do evento"
          >
            {pollEvents.map((row) => {
              const selected = row.id === selectedEventId;
              return (
                <button
                  key={row.id}
                  type="button"
                  role="listitem"
                  className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left text-sm font-semibold transition-colors ${
                    selected
                      ? "border-[var(--primary)] bg-[var(--primary)]/5 text-[var(--foreground)]"
                      : "border-[var(--border)] bg-[var(--card)] text-[var(--foreground)]"
                  }`}
                  aria-pressed={selected}
                  onClick={() => setSelectedEventId(row.id)}
                >
                  <span className="min-w-0 flex-1 truncate">{row.title}</span>
                  <span className="shrink-0 text-xs font-medium text-[var(--muted)]">
                    {POLL_EVENT_STATUS_LABEL[row.status]} ·{" "}
                    {row.questionsCount.toLocaleString("pt-BR")} pergunta
                    {row.questionsCount === 1 ? "" : "s"}
                  </span>
                </button>
              );
            })}
          </div>
          {selectedEventId != null ? (
            <PollEventWorkspace
              eventId={selectedEventId}
              embedded
              onDeleted={() => {
                void (async () => {
                  setSelectedEventId(null);
                  const rows = await listPollEvents(itemId);
                  setPollEvents(rows);
                  onItemUpdated({
                    ...item,
                    pollEventsCount: rows.length,
                    createdPollEventId: undefined,
                  });
                })();
              }}
            />
          ) : null}
        </div>
      ) : !canUpdate ? (
        <p className="text-[var(--muted)]">Nenhuma enquete vinculada.</p>
      ) : null}

      <InternalAgendaTabFooter
        canUpdate={canUpdate}
        busy={busy || loading}
        onBack={onBack}
        onCancel={onCancel}
        onSaveDraftClose={onSaveDraftClose}
        onAdvance={onAdvance}
      />

      <InternalAgendaCreatePollEventDialog
        open={createOpen}
        itemId={itemId}
        defaultTitle={defaultCreateTitle}
        onClose={() => setCreateOpen(false)}
        onCreated={async (updated) => {
          onItemUpdated(updated);
          const createdId =
            typeof updated.createdPollEventId === "number"
              ? updated.createdPollEventId
              : null;
          await load();
          if (createdId != null) {
            setSelectedEventId(createdId);
          }
        }}
      />
    </div>
  );
}
