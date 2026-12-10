"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { z } from "zod";

import { FormStageField } from "@/components/forms/FormStageField";
import { MusicLoader } from "@/components/MusicLoader";
import { useAuth } from "@/contexts/AuthContext";
import {
  confirmInternalAgendaAttendance,
  confirmInternalAgendaAwareness,
  getInternalAgendaParticipantView,
} from "@/domains/internalAgenda/api";
import { formatInternalAgendaAttendanceStatus } from "@/domains/internalAgenda/attendanceLabels";
import type { InternalAgendaParticipantView } from "@/domains/internalAgenda/types";
import { userFacingError } from "@/lib/userMessages";

const declineSchema = z.object({
  justification: z.string().max(2000),
});

export default function AgendaInternaParticipantPage() {
  const params = useParams();
  const itemId = Number(params.id);
  const { isHydrated, isLoggedIn } = useAuth();
  const [view, setView] = useState<InternalAgendaParticipantView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [declineOpen, setDeclineOpen] = useState(false);

  const declineForm = useForm<z.infer<typeof declineSchema>>({
    resolver: zodResolver(declineSchema),
    defaultValues: { justification: "" },
  });

  const load = useCallback(async () => {
    if (!Number.isFinite(itemId) || itemId <= 0) return;
    setLoading(true);
    setError(null);
    try {
      setView(await getInternalAgendaParticipantView(itemId));
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível carregar o convite."));
    } finally {
      setLoading(false);
    }
  }, [itemId]);

  useEffect(() => {
    if (!isHydrated) return;
    if (!isLoggedIn) {
      setLoading(false);
      setError("Faça login para responder ao convite.");
      return;
    }
    void load();
  }, [isHydrated, isLoggedIn, load]);

  if (!isHydrated || loading) {
    return <MusicLoader label="Carregando…" />;
  }

  if (error || !view) {
    return (
      <main className="mx-auto max-w-lg p-6">
        <p className="text-sm text-[var(--danger)]" role="alert">
          {error ?? "Convite não disponível."}
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-lg space-y-5 p-6">
      <header>
        <h1 className="text-2xl font-semibold">{view.title}</h1>
        {view.description ? (
          <p className="mt-2 text-[var(--muted)]">{view.description}</p>
        ) : null}
        <p className="mt-2 text-sm text-[var(--muted)]">
          {view.venue}
          {view.videoUrl ? ` · ${view.videoUrl}` : ""}
        </p>
      </header>

      {view.presentationId ? (
        <Link
          href={`/agenda/${view.presentationId}`}
          className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-[var(--color-brand-strong)] no-underline hover:underline"
        >
          Ver evento na agenda
          <span className="material-icons text-base" aria-hidden>
            arrow_forward
          </span>
        </Link>
      ) : null}

      <section className="space-y-3 rounded-xl border border-[var(--border)] p-4">
        <h2 className="font-semibold">Sua participação</h2>
        <p className="text-sm text-[var(--muted)]">
          Status:{" "}
          {formatInternalAgendaAttendanceStatus(
            view.myParticipation.attendanceStatus,
          )}
        </p>
        <div className="flex flex-col gap-2">
          <button
            type="button"
            className="btn-primary min-h-11"
            onClick={() =>
              void confirmInternalAgendaAttendance(itemId, { decline: false }).then(
                setView,
              )
            }
          >
            Confirmar presença
          </button>
          <button
            type="button"
            className="btn-outline-primary min-h-11"
            onClick={() => setDeclineOpen((open) => !open)}
          >
            Não poderei participar
          </button>
          {declineOpen ? (
            <FormProvider {...declineForm}>
            <form
              className="space-y-2"
              onSubmit={declineForm.handleSubmit(async (values) => {
                const updated = await confirmInternalAgendaAttendance(itemId, {
                  decline: true,
                  justification: values.justification.trim() || undefined,
                });
                setView(updated);
                setDeclineOpen(false);
              })}
            >
              <FormStageField
                name="justification"
                label="Justificativa"
                type="textarea"
                optionalMessage="Opcional."
              />
              <button type="submit" className="btn-outline-primary min-h-11 w-full">
                Enviar resposta
              </button>
            </form>
            </FormProvider>
          ) : null}
          <button
            type="button"
            className="btn-outline-primary min-h-11"
            onClick={() =>
              void confirmInternalAgendaAwareness(itemId).then(setView)
            }
          >
            Registrar ciência
          </button>
        </div>
      </section>
    </main>
  );
}