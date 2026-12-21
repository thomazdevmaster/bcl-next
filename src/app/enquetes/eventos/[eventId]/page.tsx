"use client";

import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { MusicLoader } from "@/components/MusicLoader";
import { PollEventVoteWizard } from "@/components/domain/polls/PollEventVoteWizard";
import { useAuth } from "@/contexts/AuthContext";
import { getPollEventShowcase } from "@/domains/polls/eventApi";
import {
  POLL_EVENT_STATUS_LABEL,
  type PollEventShowcase,
} from "@/domains/polls/eventTypes";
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

      <PollEventVoteWizard eventId={eventId} />
    </main>
  );
}
