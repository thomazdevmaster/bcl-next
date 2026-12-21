"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";

import { EntityDialog } from "@/components/shared/EntityDialog";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import { closePoll, getPollLive } from "@/domains/polls/api";
import {
  pollCloseDefaultValues,
  pollCloseSchema,
  toPollClosePayload,
  type PollCloseFormValues,
} from "@/domains/polls/schemas/pollClose.schema";
import type { PollRecord } from "@/domains/polls/types";
import { userFacingError } from "@/lib/userMessages";

export function PollCloseDialog({
  record,
  onClose,
  onClosed,
}: {
  record: PollRecord | null;
  onClose: () => void;
  onClosed: () => void | Promise<void>;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingCount, setPendingCount] = useState(0);

  const form = useForm<PollCloseFormValues>({
    resolver: zodResolver(pollCloseSchema),
    defaultValues: pollCloseDefaultValues,
  });

  useEffect(() => {
    if (!record) return;
    form.reset(pollCloseDefaultValues);
    setError(null);
    void getPollLive(record.id)
      .then((live) => setPendingCount(live.pendingCount))
      .catch(() => setPendingCount(record.recipientCount - record.respondedCount));
  }, [record, form]);

  const incomplete = pendingCount > 0;
  const acknowledge = form.watch("acknowledgeIncomplete");
  const submit = async (values: PollCloseFormValues) => {
    if (!record) return;
    if (incomplete && !values.acknowledgeIncomplete) {
      form.setError("acknowledgeIncomplete", {
        message: "Confirme o encerramento com votos pendentes.",
      });
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await closePoll(record.id, {
        ...toPollClosePayload(values),
        publishResults: false,
      });
      await onClosed();
      onClose();
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível encerrar."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <EntityDialog
      open={Boolean(record)}
      onClose={onClose}
      title="Encerrar pergunta?"
      description="A pergunta deixa de aceitar novos votos. A publicação dos resultados é feita pela enquete inteira."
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
          {incomplete ? (
            <p className="text-sm text-[var(--muted)]" role="status">
              Ainda há {pendingCount} participante(s) sem voto enviado.
            </p>
          ) : null}
          {incomplete ? (
            <>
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
            </>
          ) : null}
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
              {saving ? "Encerrando…" : "Encerrar"}
            </button>
          </div>
        </form>
      </FormProvider>
    </EntityDialog>
  );
}