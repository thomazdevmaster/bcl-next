"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";

import { EntityDialog } from "@/components/shared/EntityDialog";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import { closePollEvent } from "@/domains/polls/eventApi";
import {
  pollCloseDefaultValues,
  pollCloseSchema,
  toPollClosePayload,
  type PollCloseFormValues,
} from "@/domains/polls/schemas/pollClose.schema";
import { userFacingError } from "@/lib/userMessages";

export function PollEventCloseDialog({
  eventId,
  open,
  onClose,
  onClosed,
}: {
  eventId: number;
  open: boolean;
  onClose: () => void;
  onClosed: () => void | Promise<void>;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<PollCloseFormValues>({
    resolver: zodResolver(pollCloseSchema),
    defaultValues: pollCloseDefaultValues,
  });

  const acknowledge = form.watch("acknowledgeIncomplete");
  const publishResults = form.watch("publishResults");

  const submit = async (values: PollCloseFormValues) => {
    setSaving(true);
    setError(null);
    try {
      await closePollEvent(eventId, toPollClosePayload(values));
      await onClosed();
      onClose();
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível encerrar a enquete."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <EntityDialog
      open={open}
      onClose={onClose}
      title="Encerrar enquete?"
      description="Todas as perguntas publicadas serão encerradas. Você pode publicar os resultados agora ou depois."
      size="md"
      placement="mobile-full"
      confirmBeforeClose
    >
      <FormProvider {...form}>
        <form
          className="space-y-4"
          noValidate
          onSubmit={form.handleSubmit(submit)}
        >
          <IconCheckbox
            name="publishResults"
            label="Publicar resultados agora"
            checked={publishResults}
            onChange={(value) => form.setValue("publishResults", value, { shouldDirty: true })}
          />
          <IconCheckbox
            name="acknowledgeIncomplete"
            label="Encerrar mesmo com votos pendentes"
            checked={acknowledge}
            onChange={(value) =>
              form.setValue("acknowledgeIncomplete", value, { shouldDirty: true })
            }
          />
          <IconCheckbox
            name="markMissingAsAbstained"
            label="Marcar pendentes como abstenção"
            checked={form.watch("markMissingAsAbstained")}
            onChange={(value) =>
              form.setValue("markMissingAsAbstained", value, { shouldDirty: true })
            }
          />
          {error ? (
            <p className="text-sm text-[var(--destructive)]" role="alert">
              {error}
            </p>
          ) : null}
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              className="min-h-11 rounded-xl border border-[var(--border)] px-4 font-medium"
              onClick={onClose}
            >
              Voltar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-11 rounded-xl bg-[var(--primary)] px-4 font-semibold text-[var(--primary-foreground)] disabled:opacity-60"
            >
              {saving ? "Encerrando…" : "Encerrar enquete"}
            </button>
          </div>
        </form>
      </FormProvider>
    </EntityDialog>
  );
}