"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm } from "react-hook-form";
import { useEffect, useState } from "react";

import { FormStageField } from "@/components/forms/FormStageField";
import { EntityDialog } from "@/components/shared/EntityDialog";
import { cancelInternalAgendaItem } from "@/domains/internalAgenda/api";
import { internalAgendaItemDisplayTitle } from "@/domains/internalAgenda/itemListLabels";
import {
  internalAgendaCancelSchema,
  type InternalAgendaCancelFormValues,
} from "@/domains/internalAgenda/schemas/cancel.schema";
import type { InternalAgendaItemSummary } from "@/domains/internalAgenda/types";
import { userFacingError } from "@/lib/userMessages";

export function InternalAgendaCancelDialog({
  open,
  item,
  onClose,
  onCancelled,
}: {
  open: boolean;
  item: InternalAgendaItemSummary | null;
  onClose: () => void;
  onCancelled: () => void | Promise<void>;
}) {
  const form = useForm<InternalAgendaCancelFormValues>({
    resolver: zodResolver(internalAgendaCancelSchema),
    defaultValues: { cancellationReason: "" },
    mode: "onTouched",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      form.reset({ cancellationReason: "" });
      setError(null);
    }
  }, [open, form]);

  if (!item) return null;

  const title = internalAgendaItemDisplayTitle(item.title);

  return (
    <EntityDialog
      open={open}
      title="Cancelar evento"
      description={`Informe o motivo do cancelamento de “${title}”. Os participantes receberão uma notificação.`}
      onClose={onClose}
    >
      <FormProvider {...form}>
        <form
          noValidate
          className="space-y-4"
          onSubmit={form.handleSubmit(async (values) => {
            setSaving(true);
            setError(null);
            try {
              await cancelInternalAgendaItem(item.id, values.cancellationReason);
              await onCancelled();
              onClose();
            } catch (caught) {
              setError(
                userFacingError(caught, "Não foi possível cancelar o evento."),
              );
            } finally {
              setSaving(false);
            }
          })}
        >
          <FormStageField
            name="cancellationReason"
            label="Motivo do cancelamento"
            type="textarea"
            wide
            required
            infoMessage="Este texto será enviado aos participantes e ficará registrado no evento."
          />
          {error ? (
            <p className="text-sm text-[var(--danger)]" role="alert">
              {error}
            </p>
          ) : null}
          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--border)] px-4 text-sm font-semibold"
              disabled={saving}
              onClick={onClose}
            >
              Voltar
            </button>
            <button
              type="submit"
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--destructive)] px-4 text-sm font-semibold text-[var(--destructive-foreground)]"
              disabled={saving}
            >
              {saving ? "Cancelando…" : "Confirmar cancelamento"}
            </button>
          </div>
        </form>
      </FormProvider>
    </EntityDialog>
  );
}