"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";

import { EntityDialog } from "@/components/shared/EntityDialog";
import { DocumentPublishNotificationFields } from "@/components/domain/documents/DocumentPublishNotificationFields";
import { publishPoll, previewPollAudience } from "@/domains/polls/api";
import {
  pollPublishDefaultValues,
  pollPublishSchema,
  type PollPublishFormValues,
} from "@/domains/polls/schemas/pollPublish.schema";
import type { PollRecord } from "@/domains/polls/types";
import { userFacingError } from "@/lib/userMessages";

export function PollPublishDialog({
  record,
  onClose,
  onPublished,
}: {
  record: PollRecord | null;
  onClose: () => void;
  onPublished: () => void | Promise<void>;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<PollPublishFormValues>({
    resolver: zodResolver(pollPublishSchema),
    defaultValues: pollPublishDefaultValues,
    mode: "onTouched",
  });

  useEffect(() => {
    if (!record) return;
    form.reset({
      ...pollPublishDefaultValues,
      sendNotification: true,
      notificationTitle:
        record.notificationTitle?.trim() ||
        record.title?.trim() ||
        "Nova enquete",
      notificationBody:
        record.notificationBody?.trim() || record.question.trim(),
    });
    setError(null);
  }, [record, form]);

  const submit = async (values: PollPublishFormValues) => {
    if (!record) return;
    setSaving(true);
    setError(null);
    try {
      await publishPoll(record.id, values);
      await onPublished();
      onClose();
    } catch (caught) {
      setError(
        userFacingError(caught, "Não foi possível publicar a enquete."),
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <EntityDialog
      open={Boolean(record)}
      onClose={onClose}
      title="Publicar enquete"
      description="Escolha quem pode votar e envie a notificação no portal."
      size="lg"
      placement="mobile-full"
      confirmBeforeClose
    >
      <FormProvider {...form}>
        <form
          className="space-y-5 px-4 pb-6 pt-2 sm:px-6"
          onSubmit={form.handleSubmit(submit)}
          noValidate
        >
          {error ? (
            <p className="text-sm text-[var(--destructive)]" role="alert">
              {error}
            </p>
          ) : null}
          <DocumentPublishNotificationFields
            audienceOnly
            notificationEntityLabel="enquete"
            previewAudienceFn={previewPollAudience}
          />
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              className="btn-outline-primary min-h-12 px-4"
              disabled={saving}
              onClick={onClose}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn-primary min-h-12 px-4"
              disabled={saving}
            >
              {saving ? "Publicando…" : "Publicar"}
            </button>
          </div>
        </form>
      </FormProvider>
    </EntityDialog>
  );
}