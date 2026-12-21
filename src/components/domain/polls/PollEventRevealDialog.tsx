"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";

import { EntityDialog } from "@/components/shared/EntityDialog";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import { getPollEvent, revealPollEventResults } from "@/domains/polls/eventApi";
import {
  pollRevealDefaultValues,
  pollRevealSchema,
  toPollRevealPayload,
  type PollRevealFormValues,
} from "@/domains/polls/schemas/pollReveal.schema";
import { userFacingError } from "@/lib/userMessages";

export function PollEventRevealDialog({
  eventId,
  open,
  onClose,
  onRevealed,
}: {
  eventId: number;
  open: boolean;
  onClose: () => void;
  onRevealed: () => void | Promise<void>;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingCount, setPendingCount] = useState(0);

  const form = useForm<PollRevealFormValues>({
    resolver: zodResolver(pollRevealSchema),
    defaultValues: pollRevealDefaultValues,
  });

  useEffect(() => {
    if (!open) return;
    form.reset(pollRevealDefaultValues);
    setError(null);
    void getPollEvent(eventId)
      .then((event) => {
        const submitted =
          typeof event.submittedCount === "number" ? event.submittedCount : 0;
        setPendingCount(Math.max(0, event.recipientCount - submitted));
      })
      .catch(() => setPendingCount(0));
  }, [open, eventId, form]);

  const incomplete = pendingCount > 0;
  const acknowledge = form.watch("acknowledgeIncomplete");
  const markAbstained = form.watch("markMissingAsAbstained");

  const submit = async (values: PollRevealFormValues) => {
    if (incomplete && !values.acknowledgeIncomplete) {
      form.setError("acknowledgeIncomplete", {
        message: "Confirme que deseja publicar com votos pendentes.",
      });
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await revealPollEventResults(eventId, toPollRevealPayload(values));
      await onRevealed();
      onClose();
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível publicar os resultados."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <EntityDialog
      open={open}
      onClose={onClose}
      title="Publicar resultados da enquete?"
      description="Todas as perguntas encerradas passam a exibir resultados para os participantes de uma só vez."
      size="md"
      placement="mobile-full"
      confirmBeforeClose
    >
      <FormProvider {...form}>
        <form
          className="space-y-4 px-4 pb-6 pt-2 sm:px-6"
          noValidate
          onSubmit={(event) => void form.handleSubmit(submit)(event)}
        >
          {incomplete ? (
            <p className="text-sm text-[var(--foreground)]" role="status">
              Ainda há{" "}
              <strong>{pendingCount}</strong> participante
              {pendingCount === 1 ? "" : "s"} sem envio de votos na enquete.
            </p>
          ) : (
            <p className="text-sm text-[var(--muted)]" role="status">
              Todos os destinatários já enviaram votos ou foram registrados.
            </p>
          )}

          {incomplete ? (
            <>
              <IconCheckbox
                name="acknowledgeIncomplete"
                label="Publicar mesmo com votos pendentes"
                icon="warning"
                checked={acknowledge}
                onChange={(value) =>
                  form.setValue("acknowledgeIncomplete", value, {
                    shouldTouch: true,
                    shouldValidate: true,
                  })
                }
              />
              {form.formState.errors.acknowledgeIncomplete ? (
                <p className="text-sm text-[var(--destructive)]" role="alert">
                  {form.formState.errors.acknowledgeIncomplete.message}
                </p>
              ) : null}
            </>
          ) : null}

          <IconCheckbox
            name="markMissingAsAbstained"
            label="Registrar abstenção para quem não votou"
            icon="person_off"
            checked={markAbstained}
            onChange={(value) =>
              form.setValue("markMissingAsAbstained", value, { shouldTouch: true })
            }
          />

          {error ? (
            <p className="text-sm text-[var(--destructive)]" role="alert">
              {error}
            </p>
          ) : null}

          <div className="flex flex-col gap-2 sm:flex-row-reverse">
            <button
              type="submit"
              disabled={saving}
              className="min-h-11 flex-1 rounded-xl bg-[var(--primary)] font-semibold text-[var(--primary-foreground)] disabled:opacity-60"
            >
              {saving ? "Publicando…" : "Publicar resultados"}
            </button>
            <button
              type="button"
              className="min-h-11 flex-1 rounded-xl border border-[var(--border)] font-medium"
              onClick={onClose}
            >
              Cancelar
            </button>
          </div>
        </form>
      </FormProvider>
    </EntityDialog>
  );
}