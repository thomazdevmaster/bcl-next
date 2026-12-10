"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { z } from "zod";

import { FormStageField } from "@/components/forms/FormStageField";
import { EntityDialog } from "@/components/shared/EntityDialog";
import { inviteInternalAgendaItem } from "@/domains/internalAgenda/api";
import type { InternalAgendaItemDetail } from "@/domains/internalAgenda/types";
import { userFacingError } from "@/lib/userMessages";

const inviteSchema = z.object({
  notificationTitle: z.string().max(120),
  notificationBody: z.string().max(5000),
});

type InviteValues = z.infer<typeof inviteSchema>;

export function InternalAgendaInviteDialog({
  open,
  itemId,
  userIds,
  defaultTitle,
  defaultNotificationTitle,
  defaultBody,
  onClose,
  onSent,
  onItemUpdated,
}: {
  open: boolean;
  itemId: number;
  userIds?: number[];
  defaultTitle: string;
  defaultNotificationTitle?: string;
  defaultBody?: string;
  onClose: () => void;
  onSent: () => void | Promise<void>;
  onItemUpdated?: (item: InternalAgendaItemDetail) => void;
}) {
  const form = useForm<InviteValues>({
    resolver: zodResolver(inviteSchema),
    defaultValues: {
      notificationTitle: defaultNotificationTitle || defaultTitle,
      notificationBody: defaultBody ?? "",
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        notificationTitle: defaultNotificationTitle?.trim() || defaultTitle,
        notificationBody: defaultBody ?? "",
      });
    }
  }, [open, defaultTitle, defaultNotificationTitle, defaultBody, form]);

  return (
    <EntityDialog
      open={open}
      title="Enviar convites"
      description="Notificação personalizada para os participantes selecionados."
      onClose={onClose}
    >
      <FormProvider {...form}>
        <form
          noValidate
          className="space-y-4"
          onSubmit={form.handleSubmit(async (values) => {
            try {
              const updated = await inviteInternalAgendaItem(itemId, {
                notificationTitle: values.notificationTitle.trim() || undefined,
                notificationBody: values.notificationBody.trim() || undefined,
                sendNotification: true,
                userIds,
              });
              onItemUpdated?.(updated);
              await onSent();
              onClose();
            } catch (caught) {
              form.setError("root", {
                message: userFacingError(caught, "Não foi possível enviar."),
              });
            }
          })}
        >
          <FormStageField
            name="notificationTitle"
            label="Título da notificação"
            optionalMessage="Opcional."
          />
          <FormStageField
            name="notificationBody"
            label="Mensagem"
            type="textarea"
            wide
            infoMessage="Opcional. Se vazio, usamos texto com primeiro nome e dados do evento."
          />
          {form.formState.errors.root ? (
            <p className="text-sm text-[var(--danger)]" role="alert">
              {form.formState.errors.root.message}
            </p>
          ) : null}
          <button type="submit" className="btn-primary min-h-11 w-full">
            Enviar convites
          </button>
        </form>
      </FormProvider>
    </EntityDialog>
  );
}