"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";

import { AgendaEventPreviewFrame } from "@/components/public/AgendaUpcomingEventsGrid";
import { PresentationEventCard } from "@/components/public/PresentationEventCard";
import { PresentationTypeBadge } from "@/components/public/PresentationTypeBadge";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import { saveInternalAgendaPublicationDraft } from "@/domains/internalAgenda/api";
import { eventTypeFromItemCategory } from "@/domains/internalAgenda/itemCategoryEventType";
import { internalAgendaItemPath } from "@/domains/internalAgenda/itemRoutes";
import { itemToPresentationPreview } from "@/domains/internalAgenda/itemPresentationPreview";
import {
  internalAgendaPublicationSettingsSchema,
  publicationSettingsFromDraft,
  type InternalAgendaPublicationSettingsValues,
} from "@/domains/internalAgenda/schemas/publicationSettings.schema";
import type { InternalAgendaItemDetail } from "@/domains/internalAgenda/types";
import type { EntityId } from "@/domains/shared";
import { agendaEventDetailPath } from "@/lib/safeReturnPath";
import { userFacingError } from "@/lib/userMessages";

type Props = {
  itemId: number;
  item: InternalAgendaItemDetail;
  canUpdate: boolean;
  listHref: string;
  onBack: () => void;
  onSaved: (item: InternalAgendaItemDetail) => void;
  onPublish: (settings: InternalAgendaPublicationSettingsValues) => void;
  hideViewActions?: boolean;
};

export function InternalAgendaPublicationTab({
  itemId,
  item,
  canUpdate,
  listHref,
  onBack,
  onSaved,
  onPublish,
  hideViewActions = false,
}: Props) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const loadedRef = useRef(publicationSettingsFromDraft(item.publicationDraft));

  const form = useForm<InternalAgendaPublicationSettingsValues>({
    resolver: zodResolver(internalAgendaPublicationSettingsSchema),
    defaultValues: loadedRef.current,
    mode: "onTouched",
  });

  const publishOnAgenda = form.watch("publishOnAgenda");
  const isPublic = item.visibility === "public";
  const categoryEventType = useMemo(
    () => eventTypeFromItemCategory(item),
    [item],
  );

  useEffect(() => {
    const values = publicationSettingsFromDraft(item.publicationDraft);
    loadedRef.current = values;
    form.reset(values);
  }, [item.publicationDraft, form]);

  const preview = useMemo(
    () =>
      itemToPresentationPreview(item, {
        presentationId: item.presentationId,
        eventType: categoryEventType,
        isPublic,
      }),
    [categoryEventType, isPublic, item],
  );

  const previewDetailsHref = useMemo(() => {
    const presentationId =
      item.presentationId ?? positiveEntityIdAsNumber(preview.id);
    if (presentationId == null) {
      return undefined;
    }
    return agendaEventDetailPath(
      presentationId,
      internalAgendaItemPath(itemId, { secao: "publicacao" }),
    );
  }, [item.presentationId, itemId, preview.id]);

  const resetToLoaded = () => {
    form.reset(loadedRef.current);
    setError(null);
  };

  const persist = async (
    values: InternalAgendaPublicationSettingsValues,
    closeAfter: boolean,
  ): Promise<boolean> => {
    if (values.publishOnAgenda && item.categoryId == null) {
      setError("Selecione o tipo de evento na aba Dados antes de publicar na agenda.");
      return false;
    }
    setSaving(true);
    setError(null);
    try {
      const updated = await saveInternalAgendaPublicationDraft(itemId, values);
      loadedRef.current = publicationSettingsFromDraft(updated.publicationDraft);
      form.reset(loadedRef.current);
      onSaved(updated);
      if (closeAfter) {
        window.location.assign(listHref);
      }
      return true;
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível salvar a publicação."));
      return false;
    } finally {
      setSaving(false);
    }
  };

  return (
    <FormProvider {...form}>
      <div className="space-y-5">
        <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 text-sm">
          <p>
            Visibilidade do item:{" "}
            <strong>{isPublic ? "Pública" : "Interna"}</strong>
          </p>
          <p className="text-[var(--muted)]">
            {isPublic
              ? "Na agenda do site, o evento aparece para todos os visitantes."
              : "Na agenda, só participantes e perfis autorizados veem o evento (evento interno)."}
          </p>
          {item.status === "published" ? (
            <p className="font-medium text-[var(--success)]">
              Item publicado
              {item.publishedAt
                ? ` em ${new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(new Date(item.publishedAt))}`
                : ""}
              .
            </p>
          ) : null}
          {item.status === "cancelled" ? (
            <div className="space-y-2">
              <p className="font-medium text-[var(--destructive)]">
                Item cancelado
                {item.cancelledAt
                  ? ` em ${new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(new Date(item.cancelledAt))}`
                  : ""}
                .
              </p>
              {item.cancellationReason?.trim() ? (
                <p className="whitespace-pre-wrap text-[var(--foreground)]">
                  <span className="font-medium">Motivo: </span>
                  {item.cancellationReason.trim()}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>

        {canUpdate ? (
          <IconCheckbox
            icon="event"
            label="Publicar na agenda"
            checked={publishOnAgenda}
            onChange={(checked) =>
              form.setValue("publishOnAgenda", checked, { shouldTouch: true })
            }
          />
        ) : (
          <p className="text-sm text-[var(--foreground)]">
            Publicar na agenda:{" "}
            <strong>{publishOnAgenda ? "Sim" : "Não"}</strong>
          </p>
        )}

        {publishOnAgenda ? (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 text-sm">
            <p className="font-medium text-[var(--foreground)]">Tipo na agenda</p>
            <p className="mt-1 text-[var(--muted)]">
              Usa o mesmo tipo definido na aba Dados. Altere lá se precisar mudar a
              categoria.
            </p>
            {categoryEventType ? (
              <div className="mt-3">
                <PresentationTypeBadge eventType={categoryEventType} />
              </div>
            ) : (
              <p className="mt-2 text-[var(--danger)]" role="alert">
                Selecione o tipo de evento na aba Dados.
              </p>
            )}
          </div>
        ) : null}

        {publishOnAgenda ? (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold">Prévia na agenda</h2>
            <p className="text-sm text-[var(--muted)]">
              Título, local, data e descrição vêm da aba Dados. O card abaixo
              usa o mesmo componente da agenda pública.
            </p>
            <AgendaEventPreviewFrame>
              <PresentationEventCard
                event={preview}
                detailsHref={previewDetailsHref}
              />
            </AgendaEventPreviewFrame>
            {item.presentationId ? (
              <div className="flex flex-wrap gap-3">
                <Link
                  href={
                    previewDetailsHref ??
                    agendaEventDetailPath(item.presentationId!)
                  }
                  className="text-sm font-semibold text-[var(--primary)] underline"
                >
                  Abrir na agenda
                </Link>
                <Link
                  href="/gestao/agenda"
                  className="text-sm font-semibold text-[var(--primary)] underline"
                >
                  Gerenciar eventos na agenda
                </Link>
              </div>
            ) : (
              <p className="text-sm text-[var(--muted)]">
                Salve para criar e vincular o evento na agenda antes de
                publicar o item.
              </p>
            )}
          </div>
        ) : null}

        {error ? (
          <p className="text-sm text-[var(--danger)]" role="alert">
            {error}
          </p>
        ) : null}

        {!canUpdate && !hideViewActions ? (
          <div className="flex justify-end border-t border-[var(--border)] pt-5">
            <button
              type="button"
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--border)] px-4 text-sm font-semibold"
              onClick={onBack}
            >
              Voltar
            </button>
          </div>
        ) : null}

        {canUpdate ? (
          <div className="flex flex-col-reverse gap-3 border-t border-[var(--border)] pt-5 sm:flex-row sm:flex-wrap sm:justify-end">
            <button
              type="button"
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--border)] px-4 text-sm font-semibold"
              disabled={saving}
              onClick={onBack}
            >
              Voltar
            </button>
            <button
              type="button"
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--border)] px-4 text-sm font-semibold"
              disabled={saving}
              onClick={() => {
                resetToLoaded();
                window.location.assign(listHref);
              }}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="btn-outline-primary min-h-11 px-4 text-sm font-semibold"
              disabled={saving}
              onClick={() =>
                void form.handleSubmit((values) => void persist(values, true))()
              }
            >
              {saving ? "Salvando…" : "Salvar"}
            </button>
            <button
              type="button"
              className="btn-primary min-h-11 px-5 text-sm font-semibold"
              disabled={saving || item.status === "published"}
              onClick={() =>
                void form.handleSubmit(async (values) => {
                  const saved = await persist(values, false);
                  if (saved) {
                    onPublish(loadedRef.current);
                  }
                })()
              }
            >
              Publicar
            </button>
          </div>
        ) : null}
      </div>
    </FormProvider>
  );
}

function positiveEntityIdAsNumber(id: EntityId): number | null {
  const parsed = typeof id === "number" ? id : Number.parseInt(String(id), 10);
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  return parsed;
}