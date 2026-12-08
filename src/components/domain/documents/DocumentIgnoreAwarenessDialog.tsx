"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm } from "react-hook-form";
import { useState } from "react";

import { FormStageField } from "@/components/forms/FormStageField";
import { EntityDialog } from "@/components/shared/EntityDialog";
import {
  ignoreDocumentRecipientAwareness,
} from "@/domains/documents/api";
import {
  ignoreDocumentAwarenessSchema,
  type IgnoreDocumentAwarenessFormValues,
} from "@/domains/documents/schemas/ignoreDocumentAwareness.schema";
import type { DocumentRecipientStatus } from "@/domains/documents/types";
import { userFacingError } from "@/lib/userMessages";

export function DocumentIgnoreAwarenessDialog({
  documentId,
  recipient,
  open,
  onClose,
  onIgnored,
}: {
  documentId: number;
  recipient: DocumentRecipientStatus | null;
  open: boolean;
  onClose: () => void;
  onIgnored: () => void | Promise<void>;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<IgnoreDocumentAwarenessFormValues>({
    resolver: zodResolver(ignoreDocumentAwarenessSchema),
    defaultValues: { justification: "" },
    mode: "onTouched",
  });

  const displayName =
    recipient?.displayName?.trim() ||
    recipient?.username?.trim() ||
    (recipient ? `Usuário ${recipient.userId}` : "");

  const submit = async (values: IgnoreDocumentAwarenessFormValues) => {
    if (!recipient) return;
    setSaving(true);
    setError(null);
    try {
      await ignoreDocumentRecipientAwareness(
        documentId,
        recipient.userId,
        values.justification.trim(),
      );
      form.reset({ justification: "" });
      await onIgnored();
      onClose();
    } catch (caught) {
      setError(
        userFacingError(caught, "Não foi possível ignorar a ciência."),
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <EntityDialog
      open={open && Boolean(recipient)}
      title="Ignorar ciência"
      description={
        recipient
          ? `Dispensar a ciência de ${displayName} após o prazo. A justificativa fica registrada para a gestão.`
          : undefined
      }
      size="md"
      placement="mobile-full"
      confirmBeforeClose={form.formState.isDirty}
      onClose={() => {
        form.reset({ justification: "" });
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
          <FormStageField<IgnoreDocumentAwarenessFormValues>
            name="justification"
            label="Justificativa"
            type="textarea"
            wide
            infoMessage="Obrigatória. Explique por que a ciência não será exigida para este destinatário."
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
              {saving ? "Salvando…" : "Confirmar"}
            </button>
          </div>
        </form>
      </FormProvider>
    </EntityDialog>
  );
}