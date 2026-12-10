"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";

import { EntityDialog } from "@/components/shared/EntityDialog";
import {
  notifyDocument,
  publishDocument,
} from "@/domains/documents/api";
import {
  documentPublishSchema,
  toDocumentPublishPayload,
  type DocumentPublishFormValues,
} from "@/domains/documents/schemas/documentPublish.schema";
import {
  pollEventAudienceFromSnapshot,
  type PollEventAudienceFormValues,
} from "@/domains/polls/schemas/pollEventAudience.schema";
import type { DocumentRecord } from "@/domains/documents/types";
import { userFacingError } from "@/lib/userMessages";

import { DocumentPublishNotificationFields } from "./DocumentPublishNotificationFields";

export const documentPublishDefaultValues: DocumentPublishFormValues = {
  sendNotification: true,
  notificationTitle: "",
  notificationBody: "",
  requiresAwareness: false,
  requiresAttendance: false,
  awarenessDeadline: "",
  roleKeys: [],
  userIds: [],
  boardMembers: false,
  associateCategoryIds: [],
};

export function DocumentPublishDialog({
  mode = "publish",
  record,
  defaultAudience,
  onClose,
  onPublished,
}: {
  mode?: "publish" | "notify";
  record: DocumentRecord | null;
  defaultAudience?: PollEventAudienceFormValues;
  onClose: () => void;
  onPublished: () => void | Promise<void>;
}) {
  const isNotify = mode === "notify";
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<DocumentPublishFormValues>({
    resolver: zodResolver(documentPublishSchema),
    defaultValues: documentPublishDefaultValues,
    mode: "onTouched",
  });

  useEffect(() => {
    if (!record) return;
    const savedAudience = record.audience
      ? pollEventAudienceFromSnapshot(record.audience)
      : null;
    const effectiveAudience = savedAudience ?? defaultAudience;
    form.reset({
      ...documentPublishDefaultValues,
      sendNotification: true,
      notificationTitle: record.notificationTitle?.trim() || record.title,
      notificationBody:
        record.notificationBody?.trim() ||
        record.description?.trim() ||
        record.title,
      requiresAwareness: record.requiresAwareness ?? false,
      requiresAttendance: record.requiresAttendance ?? false,
      awarenessDeadline: record.awarenessDeadline?.slice(0, 10) ?? "",
      roleKeys: effectiveAudience?.roleKeys ?? [],
      userIds: effectiveAudience?.userIds ?? [],
      boardMembers: effectiveAudience?.boardMembers ?? false,
      associateCategoryIds: effectiveAudience?.associateCategoryIds ?? [],
    });
    setError(null);
  }, [defaultAudience, record, form]);

  const submit = async (values: DocumentPublishFormValues) => {
    if (!record) return;
    setSaving(true);
    setError(null);
    try {
      const payload = toDocumentPublishPayload({
        ...values,
        sendNotification: isNotify ? true : values.sendNotification,
      });
      if (isNotify) {
        const { sendNotification: _omit, ...notifyPayload } = payload;
        void _omit;
        await notifyDocument(record.id, notifyPayload);
      } else {
        await publishDocument(record.id, payload);
      }
      await onPublished();
      onClose();
    } catch (caught) {
      setError(
        userFacingError(
          caught,
          isNotify
            ? "Não foi possível enviar a notificação."
            : "Não foi possível publicar o documento.",
        ),
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <EntityDialog
      open={Boolean(record)}
      title={isNotify ? "Enviar nova notificação" : "Publicar documento"}
      description={
        record
          ? isNotify
            ? `Novo alerta no portal para ${record.title}. Quem já tinha acesso mantém o arquivo se continuar na audiência.`
            : `Defina publicação e, se quiser, uma nova notificação. ${record.title}`
          : undefined
      }
      size="lg"
      placement="mobile-full"
      confirmBeforeClose
      onClose={onClose}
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
            mode={isNotify ? "notify" : "publish"}
            documentId={record?.id}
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
              {saving
                ? isNotify
                  ? "Enviando…"
                  : "Publicando…"
                : isNotify
                  ? "Enviar notificação"
                  : "Publicar"}
            </button>
          </div>
        </form>
      </FormProvider>
    </EntityDialog>
  );
}