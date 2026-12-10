"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";

import { EntityDialog } from "@/components/shared/EntityDialog";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import { getPollLive, revealPollResults } from "@/domains/polls/api";
import {
  pollRevealDefaultValues,
  pollRevealSchema,
  toPollRevealPayload,
  type PollRevealFormValues,
} from "@/domains/polls/schemas/pollReveal.schema";
import type { PollRecord } from "@/domains/polls/types";
import { userFacingError } from "@/lib/userMessages";

export function PollRevealDialog({
  record,
  onClose,
  onRevealed,
}: {
  record: PollRecord | null;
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
    if (!record) return;
    form.reset(pollRevealDefaultValues);
    setError(null);
    void getPollLive(record.id)
      .then((live) => setPendingCount(live.pendingCount))
      .catch(() => setPendingCount(record.recipientCount - record.respondedCount));
  }, [record, form]);

  const incomplete = pendingCount > 0;
  const acknowledge = form.watch("acknowledgeIncomplete");
  const markAbstained = form.watch("markMissingAsAbstained");

  const submit = async (values: PollRevealFormValues) => {
    if (!record) return;
    if (incomplete && !values.acknowledgeIncomplete) {
      form.setError("acknowledgeIncomplete", {
        message: "Confirme que deseja revelar com votos pendentes.",
      });
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await revealPollResults(record.id, toPollRevealPayload(values));
      await onRevealed();
      onClose();
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível revelar."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <EntityDialog
      open={Boolean(record)}
      onClose={onClose}
      title="Revelar resultados?"
      description="A votação será encerrada e os participantes poderão ver os resultados."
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
              {pendingCount === 1 ? "" : "s"} sem voto.
            </p>
          ) : (
            <p className="text-sm text-[var(--muted)]" role="status">
              Todos os destinatários já votaram ou foram registrados.
            </p>
          )}

          {incomplete ? (
            <>
              <IconCheckbox
                name="acknowledgeIncomplete"
                label="Revelar mesmo com votos pendentes"
                icon="warning"
                checked={acknowledge}
                onChange={(value) =>
                  form.setValue("acknowledgeIncomplete", value, {
                    shouldTouch: true,
                    shouldValidate: true,
                  })
                }
              />
              <IconCheckbox
                name="markMissingAsAbstained"
                label="Registrar abstenção para quem não votou"
                icon="person_off"
                checked={markAbstained}
                onChange={(value) =>
                  form.setValue("markMissingAsAbstained", value, {
                    shouldTouch: true,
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
              {saving ? "Revelando…" : "Revelar resultados"}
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