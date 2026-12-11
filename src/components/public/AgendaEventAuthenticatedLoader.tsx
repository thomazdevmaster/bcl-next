"use client";

import { useEffect, useState } from "react";

import { MusicLoader } from "@/components/MusicLoader";
import { AgendaEventView } from "@/components/public/AgendaEventView";
import {
  canonicalPortalItemId,
  fetchPortalAgendaEventAuthenticated,
} from "@/domains/internalAgenda/portalApi";
import { portalAgendaEventToPresentation } from "@/domains/internalAgenda/portalEvent";
import type { Presentation } from "@/domains/presentations/types";
import { useRouter } from "next/navigation";

export function AgendaEventAuthenticatedLoader({
  id,
  returnPath,
}: {
  id: string;
  returnPath?: string | null;
}) {
  const router = useRouter();
  const [event, setEvent] = useState<Presentation | null>(null);
  const [loading, setLoading] = useState(true);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setMissing(false);
    fetchPortalAgendaEventAuthenticated(id)
      .then((payload) => {
        if (!active) return;
        if (!payload) {
          setMissing(true);
          return;
        }
        const canonical = canonicalPortalItemId(id, payload);
        if (canonical) {
          const suffix =
            returnPath != null && returnPath !== ""
              ? `?voltar=${encodeURIComponent(returnPath)}`
              : "";
          router.replace(`/agenda/${canonical}${suffix}`);
          return;
        }
        setEvent(portalAgendaEventToPresentation(payload));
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