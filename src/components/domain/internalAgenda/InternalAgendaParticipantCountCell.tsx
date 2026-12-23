"use client";

import { useCallback, useEffect, useState } from "react";

import { MusicLoader } from "@/components/MusicLoader";
import { EntityDialog } from "@/components/shared/EntityDialog";
import { listInternalAgendaParticipantStatuses } from "@/domains/internalAgenda/api";
import { internalAgendaItemDisplayTitle } from "@/domains/internalAgenda/itemListLabels";
import type { InternalAgendaParticipantRow } from "@/domains/internalAgenda/types";
import { PersonPresenceLabel } from "@/components/shared/PersonPresenceLabel";
import { userFacingError } from "@/lib/userMessages";

function participantLabel(row: InternalAgendaParticipantRow): string {
  const name = row.displayName?.trim() || row.firstName?.trim();
  return name || `Usuário #${row.userId}`;
}

export function InternalAgendaParticipantCountCell({
  itemId,
  itemTitle,
  count,
}: {
  itemId: number;
  itemTitle: string;
  count: number;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recipients, setRecipients] = useState<InternalAgendaParticipantRow[]>(
    [],
  );

  const formatted = count.toLocaleString("pt-BR");
  const title = internalAgendaItemDisplayTitle(itemTitle);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await listInternalAgendaParticipantStatuses(itemId);
      const sorted = [...response.recipients].sort((a, b) =>
        participantLabel(a).localeCompare(participantLabel(b), "pt-BR"),
      );
      setRecipients(sorted);
    } catch (caught) {
      setError(
        userFacingError(caught, "Não foi possível carregar os participantes."),
      );
      setRecipients([]);
    } finally {
      setLoading(false);
    }
  }, [itemId]);

  useEffect(() => {
    if (!open) return;
    void load();
  }, [load, open]);

  if (count <= 0) {
    return <span>{formatted}</span>;
  }

  return (
    <>
      <button
        type="button"
        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg px-2 text-sm font-semibold text-[var(--color-brand-strong)] underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
        aria-label={`${formatted} participantes em ${title}. Ver nomes`}
        onClick={() => setOpen(true)}
      >
        {formatted}
      </button>

      <EntityDialog
        open={open}
        title="Participantes"
        description={`${title} · ${formatted} ${count === 1 ? "pessoa" : "pessoas"}`}
        size="md"
        placement="mobile-full"
        onClose={() => setOpen(false)}
      >
        {loading ? <MusicLoader label="Carregando participantes…" /> : null}
        {error ? (
          <p className="text-sm text-[var(--danger)]" role="alert">
            {error}
          </p>
        ) : null}
        {!loading && !error ? (
          <ul className="max-h-[min(60dvh,24rem)] space-y-2 overflow-y-auto text-sm">
            {recipients.map((row) => (
              <li
                key={row.userId}
                className="rounded-lg border border-[var(--border)] bg-[var(--card-secondary)] px-3 py-2"
              >
                <PersonPresenceLabel
                  userId={row.userId}
                  displayName={participantLabel(row)}
                  lastSeenAt={row.lastSeenAt}
                />
              </li>
            ))}
          </ul>
        ) : null}
      </EntityDialog>
    </>
  );
}