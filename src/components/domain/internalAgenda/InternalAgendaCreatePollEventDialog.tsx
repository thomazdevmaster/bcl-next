"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";

import { FormStageField } from "@/components/forms/FormStageField";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import { EntityDialog } from "@/components/shared/EntityDialog";
import { createInternalAgendaPollEvent } from "@/domains/internalAgenda/api";
import type { InternalAgendaItemDetail } from "@/domains/internalAgenda/types";
import {
  pollEventMetaDefaultValues,
  pollEventMetaSchema,
  type PollEventMetaFormValues,
} from "@/domains/polls/schemas/pollEventMeta.schema";
import { userFacingError } from "@/lib/userMessages";

type Props = {
  open: boolean;
  itemId: number;
  defaultTitle: string;
  onClose: () => void;
  onCreated: (item: InternalAgendaItemDetail) => void | Promise<void>;
};

export function InternalAgendaCreatePollEventDialog({
  open,
  itemId,
  defaultTitle,
  onClose,
  onCreated,
}: Props) {
  const [saving, setSaving] = useState(false);
  const form = useForm<PollEventMetaFormValues>({
    resolver: zodResolver(pollEventMetaSchema),
    defaultValues: pollEventMetaDefaultValues,
    mode: "onTouched",
  });

  useEffect(() => {
    if (!open) return;
    form.reset({
      ...pollEventMetaDefaultValues,
      title: defaultTitle.trim(),
      description: "",
      responseRequired: true,
    });
  }, [open, defaultTitle, form]);

  return (
    <EntityDialog
      open={open}
      title="Nova enquete"
      description="Defina o título e, se quiser, uma descrição para esta enquete do evento."
      onClose={onClose}
    >
      <FormProvider {...form}>
        <form
          noValidate
          className="space-y-4"
          onSubmit={form.handleSubmit(async (values) => {
            setSaving(true);
            try {
              const updated = await createInternalAgendaPollEvent(itemId, {
                title: values.title.trim(),
                description: values.description?.trim() || null,
                responseRequired: values.responseRequired,
              });
              await onCreated(updated);
              onClose();
            } catch (caught) {
              form.setError("root", {
                message: userFacingError(
                  caught,
                  "Não foi possível criar a enquete.",
                ),
              });
            } finally {
              setSaving(false);
            }
          })}
        >
          <FormStageField
            name="title"
            label="Título"
            autoComplete="off"
            infoMessage="Nome que identifica esta enquete na lista do evento."
          />
          <FormStageField
            name="description"
            label="Descrição"
            type="textarea"
            wide
            optionalMessage="Opcional."
          />
          <IconCheckbox
            name="poll-event-response-required"
            label="Participação obrigatória nesta enquete"
            icon="how_to_vote"
            checked={form.watch("responseRequired")}
            onChange={(value) =>
              form.setValue("responseRequired", value, { shouldTouch: true })
            }
          />
          {form.formState.errors.root ? (
            <p className="text-sm text-[var(--danger)]" role="alert">
              {form.formState.errors.root.message}
            </p>
          ) : null}
          <button
            type="submit"
            className="btn-primary min-h-11 w-full"
            disabled={saving}
          >
            {saving ? "Criando…" : "Criar enquete"}
          </button>
        </form>
      </FormProvider>
    </EntityDialog>
  );
}
