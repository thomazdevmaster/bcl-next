"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";

import { EntityDialog } from "@/components/shared/EntityDialog";
import { FormStageField } from "@/components/forms/FormStageField";
import { publishPollEventQuestionsDirect } from "@/domains/polls/eventApi";
import {
  pollEventNotificationPublishDefaults,
  pollEventNotificationPublishSchema,
  type PollEventNotificationPublishValues,
} from "@/domains/polls/schemas/pollEventNotificationPublish.schema";
import { userFacingError } from "@/lib/userMessages";

export function PollEventPublishDialog({
  eventId,
  eventTitle,
  eventDescription,
  pollIds,
  recipientCount,
  open,
  onClose,
  onPublished,
}: {
  eventId: number;
  eventTitle: string;
  eventDescription: string | null;
  pollIds: number[];
  recipientCount: number;
  open: boolean;
  onClose: () => void;
  onPublished: () => void | Promise<void>;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<PollEventNotificationPublishValues>({
    resolver: zodResolver(pollEventNotificationPublishSchema),
    defaultValues: pollEventNotificationPublishDefaults,
    mode: "onTouched",
  });

  useEffect(() => {
    if (!open) return;
    form.reset({
      sendNotification: true,
      notificationTitle: eventTitle.trim() || "Nova enquete",
      notificationBody:
        eventDescription?.trim() ||
        "Há perguntas publicadas para você responder.",
    });
    setError(null);
  }, [open, eventTitle, eventDescription, form]);

  const submit = async (values: PollEventNotificationPublishValues) => {
    if (pollIds.length === 0) return;
    setSaving(true);
    setError(null);
    try {
      await publishPollEventQuestionsDirect(eventId, pollIds, {
        title: values.notificationTitle,
        body: values.notificationBody,
      });
      await onPublished();
      onClose();
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível publicar a enquete."));
    } finally {
      setSaving(false);
    }
  };

  const count = pollIds.length;
  const questionLabel =
    count === 1 ? "1 pergunta" : `${count} perguntas`;

  return (
    <EntityDialog
      open={open}
      onClose={onClose}
      title="Publicar enquete"
      description={`${questionLabel} irão ao ar com uma única notificação para ${recipientCount} destinatário(s).`}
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
          <p className="text-sm text-[var(--muted)]">
            A audiência já definida no evento será usada. Os convidados recebem
            um aviso com link para a enquete inteira, não um aviso por pergunta.
          </p>
          <FormStageField
            name="notificationTitle"
            label="Título da notificação"
            type="text"
          />
          <FormStageField
            name="notificationBody"
            label="Mensagem"
            type="textarea"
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
              disabled={saving}
              className="min-h-12 rounded-xl bg-[var(--primary)] px-5 font-semibold text-[var(--primary-foreground)] disabled:opacity-60"
            >
              {saving ? "Publicando…" : "Publicar enquete"}
            </button>
          </div>
        </form>
      </FormProvider>
    </EntityDialog>
  );
}