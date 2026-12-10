"use client";

import { useEffect, useState } from "react";

import { MusicLoader } from "@/components/MusicLoader";
import { AgendaEventView } from "@/components/public/AgendaEventView";
import type { Presentation } from "@/domains/presentations/types";
import { apiFetch } from "@/lib/api";

export function AgendaEventAuthenticatedLoader({
  id,
  returnPath,
}: {
  id: string;
  returnPath?: string | null;
}) {
  const [event, setEvent] = useState<Presentation | null>(null);
  const [loading, setLoading] = useState(true);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setMissing(false);
    apiFetch<Presentation>(`/presentations/${id}`)
      .then((payload) => {
        if (!active) return;
        setEvent(payload);
      })
      .catch(() => {
        if (!active) return;
        setMissing(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <MusicLoader label="Carregando evento…" className="mt-10" />;
  }

  if (missing || !event) {
    return (
      <p className="mt-10 text-center text-[var(--muted)]" role="status">
        Evento não encontrado ou você não tem acesso.
      </p>
    );
  }

  return <AgendaEventView event={event} returnPath={returnPath} />;
}