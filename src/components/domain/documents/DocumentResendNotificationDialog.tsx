"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm } from "react-hook-form";
import { useEffect, useState } from "react";

import { FormStageField } from "@/components/forms/FormStageField";
import { EntityDialog } from "@/components/shared/EntityDialog";
import { resendDocumentRecipientNotification } from "@/domains/documents/api";
import type { DocumentRecord, DocumentRecipientStatus } from "@/domains/documents/types";
import {
  resendDocumentNotificationPayload,
  resendDocumentNotificationSchema,
  type ResendDocumentNotificationFormValues,
} from "@/domains/documents/schemas/resendDocumentNotification.schema";
import { z } from "zod";
import { userFacingError } from "@/lib/userMessages";

export function DocumentResendNotificationDialog({
  record,
  recipient,
  open,
  onClose,
  onResent,
}: {
  record: DocumentRecord;
  recipient: DocumentRecipientStatus | null;
  open: boolean;
  onClose: () => void;
  onResent: (recipient: DocumentRecipientStatus) => void | Promise<void>;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const schema = record.requiresAwareness
    ? resendDocumentNotificationSchema
    : z.object({ awarenessDeadline: z.string().trim() });

  const form = useForm<ResendDocumentNotificationFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { awarenessDeadline: "" },
    mode: "onTouched",
  });

  const displayName =
    recipient?.displayName?.trim() ||
    recipient?.username?.trim() ||
    (recipient ? `Usuário ${recipient.userId}` : "");

  useEffect(() => {
    if (!open || !record) return;
    form.reset({
      awarenessDeadline: record.awarenessDeadline?.slice(0, 10) ?? "",
    });
    setError(null);
  }, [open, record, form]);

  const submit = async (values: ResendDocumentNotificationFormValues) => {
    if (!recipient) return;
    setSaving(true);
    setError(null);
    try {
      const payload = resendDocumentNotificationPayload(
        values,
        Boolean(record.requiresAwareness),
      );
      await resendDocumentRecipientNotification(
        record.id,
        recipient.userId,
        payload,
      );
      await onResent(recipient);
      onClose();
    } catch (caught) {
      setError(
        userFacingError(caught, "Não foi possível reenviar a notificação."),
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <EntityDialog
      open={open && Boolean(recipient)}
      title="Reenviar notificação"
      description={
        recipient
          ? `Reativa o mesmo alerta no portal para ${displayName}.${
              record.requiresAwareness
                ? " O prazo de ciência do documento pode ser atualizado abaixo."
                : ""
            }`
          : undefined
      }
      size="md"
      placement="mobile-full"
      confirmBeforeClose={form.formState.isDirty}
      onClose={() => {
        form.reset({ awarenessDeadline: "" });
        setError(null);
        onClose();
      }}
    >
      <FormProvider {...form}>
        <form
          className="space-y-4 px-4 pb-6 pt-2 sm:px-6"
          onSubmit={form.handleSubmit(submit)}
          noValidate
        >
          {error ? (
            <p className="text-sm text-[var(--destructive)]" role="alert">
              {error}
            </p>
          ) : null}
          {record.requiresAwareness ? (
            <FormStageField<ResendDocumentNotificationFormValues>
              name="awarenessDeadline"
              label="Novo prazo para ciência"
              type="date"
              infoMessage="Atualiza o prazo do documento para todos os destinatários que ainda dependem de ciência."
            />
          ) : null}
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
              {saving ? "Enviando…" : "Reenviar notificação"}
            </button>
          </div>
        </form>
      </FormProvider>
    </EntityDialog>
  );
}