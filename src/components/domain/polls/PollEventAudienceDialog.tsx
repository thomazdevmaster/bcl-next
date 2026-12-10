"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";

import { DocumentPublishNotificationFields } from "@/components/domain/documents/DocumentPublishNotificationFields";
import { EntityDialog } from "@/components/shared/EntityDialog";
import {
  setPollEventAudience,
} from "@/domains/polls/eventApi";
import {
  pollEventAudienceDefaultValues,
  pollEventAudienceFromSnapshot,
  pollEventAudienceSchema,
  toPollEventAudienceRequest,
  type PollEventAudienceFormValues,
} from "@/domains/polls/schemas/pollEventAudience.schema";
import type { PollEventAudienceSnapshot } from "@/domains/polls/eventTypes";
import { userFacingError } from "@/lib/userMessages";

export function PollEventAudienceDialog({
  eventId,
  open,
  selectedCount,
  initialValues,
  onClose,
  onSaved,
}: {
  eventId: number;
  open: boolean;
  selectedCount: number;
  initialValues?: PollEventAudienceSnapshot | null;
  onClose: () => void;
  onSaved: () => void | Promise<void>;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<PollEventAudienceFormValues>({
    resolver: zodResolver(pollEventAudienceSchema),
    defaultValues: pollEventAudienceDefaultValues,
  });

  useEffect(() => {
    if (!open) return;
    form.reset(
      initialValues
        ? pollEventAudienceFromSnapshot(initialValues)
        : pollEventAudienceDefaultValues,
    );
    setError(null);
  }, [open, form, initialValues]);

  const submit = async (values: PollEventAudienceFormValues) => {
    setSaving(true);
    setError(null);
    try {
      await setPollEventAudience(eventId, toPollEventAudienceRequest(values));
      await onSaved();
      onClose();
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível salvar a audiência."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <EntityDialog
      open={open}
      onClose={onClose}
      title="Pessoas do evento"
      description={
        selectedCount > 0
          ? `A audiência vale para o evento inteiro, incluindo as ${selectedCount} pergunta(s) selecionada(s).`
          : "Quem poderá votar nas perguntas deste evento."
      }
      size="lg"
      placement="mobile-full"
      confirmBeforeClose
    >
      <FormProvider {...form}>
        <form
          className="space-y-5 px-4 pb-6 pt-2 sm:px-6"
          noValidate
          onSubmit={(event) => void form.handleSubmit(submit)(event)}
        >
          <DocumentPublishNotificationFields
            audienceOnly
            notificationEntityLabel="evento"
          />
          {error ? (
            <p className="text-sm text-[var(--destructive)]" role="alert">
              {error}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={saving}
            className="min-h-11 w-full rounded-xl bg-[var(--primary)] font-semibold text-[var(--primary-foreground)] disabled:opacity-60"
          >
            {saving ? "Salvando…" : "Salvar pessoas"}
          </button>
        </form>
      </FormProvider>
    </EntityDialog>
  );
}