"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";

import { DocumentPublishNotificationFields } from "@/components/domain/documents/DocumentPublishNotificationFields";
import { EntityDialog } from "@/components/shared/EntityDialog";
import { publishInternalAgendaItem } from "@/domains/internalAgenda/api";
import {
  createInternalAgendaPublishSchema,
  type InternalAgendaPublishFormValues,
} from "@/domains/internalAgenda/schemas/publish.schema";
import type { InternalAgendaPublicationSettingsValues } from "@/domains/internalAgenda/schemas/publicationSettings.schema";
import { documentPublishDefaultValues } from "@/components/domain/documents/DocumentPublishDialog";
import type { PollEventAudienceFormValues } from "@/domains/polls/schemas/pollEventAudience.schema";
import { userFacingError } from "@/lib/userMessages";

export function InternalAgendaPublishDialog({
  open,
  itemId,
  itemTitle,
  itemDescription,
  itemVisibility,
  publicationSettings,
  defaultAudience,
  participantCount,
  onClose,
  onPublished,
}: {
  open: boolean;
  itemId: number;
  itemTitle: string;
  itemDescription?: string | null;
  itemVisibility: "public" | "internal";
  publicationSettings: InternalAgendaPublicationSettingsValues;
  defaultAudience?: PollEventAudienceFormValues;
  participantCount: number;
  onClose: () => void;
  onPublished: () => void | Promise<void>;
}) {
  const publishSchema = useMemo(
    () => createInternalAgendaPublishSchema(participantCount),
    [participantCount],
  );
  const form = useForm<InternalAgendaPublishFormValues>({
    resolver: zodResolver(publishSchema),
    defaultValues: {
      ...documentPublishDefaultValues,
      publishOnAgenda: publicationSettings.publishOnAgenda,
      sendNotification: true,
      notificationTitle: itemTitle.trim(),
      notificationBody: "",
      roleKeys: defaultAudience?.roleKeys ?? [],
      userIds: defaultAudience?.userIds ?? [],
      boardMembers: defaultAudience?.boardMembers ?? false,
      associateCategoryIds: defaultAudience?.associateCategoryIds ?? [],
    },
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      form.reset({
        ...documentPublishDefaultValues,
        publishOnAgenda: publicationSettings.publishOnAgenda,
        sendNotification: true,
        notificationTitle: itemTitle.trim(),
        notificationBody: itemDescription?.trim() ?? "",
        roleKeys: defaultAudience?.roleKeys ?? [],
        userIds: defaultAudience?.userIds ?? [],
        boardMembers: defaultAudience?.boardMembers ?? false,
        associateCategoryIds: defaultAudience?.associateCategoryIds ?? [],
      });
      setError(null);
    }
  }, [
    open,
    publicationSettings,
    itemTitle,
    itemDescription,
    defaultAudience,
    form,
  ]);

  const isPublic = itemVisibility === "public";

  return (
    <EntityDialog
      open={open}
      title="Publicar item"
      description={
        isPublic
          ? "Confirme a notificação. O evento na agenda pública será divulgado conforme a prévia."
          : "Confirme a notificação aos participantes. O evento na agenda fica visível só para quem tem acesso interno."
      }
      onClose={onClose}
    >
      <FormProvider {...form}>
        <form
          noValidate
          className="max-h-[70dvh] space-y-4 overflow-y-auto pr-1"
          onSubmit={form.handleSubmit(async (values) => {
            setSaving(true);
            setError(null);
            try {
              await publishInternalAgendaItem(
                itemId,
                values,
                publicationSettings,
              );
              await onPublished();
              onClose();
            } catch (caught) {
              setError(userFacingError(caught, "Não foi possível publicar."));
            } finally {
              setSaving(false);
            }
          })}
        >
          <DocumentPublishNotificationFields
            mode="publish"
            notificationEntityLabel="evento"
            audienceHeadingDescription={
              isPublic
                ? "Opcional para divulgação ampla na agenda pública."
                : "Por padrão, os participantes do item recebem a notificação."
            }
          />
          {error ? (
            <p className="text-sm text-[var(--danger)]" role="alert">
              {error}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={saving}
            className="btn-primary min-h-11 w-full"
          >
            {saving ? "Publicando…" : "Confirmar publicação"}
          </button>
        </form>
      </FormProvider>
    </EntityDialog>
  );
}