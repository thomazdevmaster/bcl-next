"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { AgendaEventPreviewFrame } from "@/components/public/AgendaUpcomingEventsGrid";
import { PresentationEventCard } from "@/components/public/PresentationEventCard";
import { PresentationTypeBadge } from "@/components/public/PresentationTypeBadge";
import { eventTypeFromItemCategory } from "@/domains/internalAgenda/itemCategoryEventType";
import { internalAgendaItemPath } from "@/domains/internalAgenda/itemRoutes";
import { itemToPresentationPreview } from "@/domains/internalAgenda/itemPresentationPreview";
import type { InternalAgendaItemDetail } from "@/domains/internalAgenda/types";
import { agendaEventDetailPath } from "@/lib/safeReturnPath";

type Props = {
  itemId: number;
  item: InternalAgendaItemDetail;
  canUpdate: boolean;
  listHref: string;
  onBack: () => void;
  onPublish: () => void;
  hideViewActions?: boolean;
};

export function InternalAgendaPublicationTab({
  itemId,
  item,
  canUpdate,
  listHref,
  onBack,
  onPublish,
  hideViewActions = false,
}: Props) {
  const [error, setError] = useState<string | null>(null);
  const isPublic = item.visibility === "public";
  const categoryEventType = useMemo(
    () => eventTypeFromItemCategory(item),
    [item],
  );

  const preview = useMemo(
    () =>
      itemToPresentationPreview(item, {
        eventType: categoryEventType,
        isPublic,
      }),
    [categoryEventType, isPublic, item],
  );

  const previewDetailsHref = useMemo(
    () =>
      agendaEventDetailPath(
        itemId,
        internalAgendaItemPath(itemId, { secao: "publicacao" }),
      ),
    [itemId],
  );

  const openPublish = () => {
    if (item.categoryId == null) {
      setError(
        "Selecione o tipo de evento na aba Dados antes de publicar na agenda.",
      );
      return;
    }
    if (!isPublic && item.participantCount < 1) {
      setError(
        "Selecione participantes na aba Participantes antes de publicar um evento interno.",
      );
      return;
    }
    setError(null);
    onPublish();
  };

  return (
    <div className="space-y-5">
      <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 text-sm">
        <p>
          Visibilidade do item:{" "}
          <strong>{isPublic ? "Pública" : "Interna"}</strong>
        </p>
        <p className="text-[var(--muted)]">
          {isPublic
            ? "Ao publicar, o evento aparece na agenda do site para todos os visitantes."
            : "Ao publicar, o evento aparece na agenda só para participantes e perfis autorizados."}
        </p>
        {!isPublic && item.participantCount < 1 && item.status === "draft" ? (
          <p className="text-[var(--danger)]" role="status">
            Evento interno exige ao menos um participante selecionado para
            publicar.
          </p>
        ) : null}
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

      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Prévia na agenda</h2>
        <p className="text-sm text-[var(--muted)]">
          Título, local, data e descrição vêm da aba Dados. O card abaixo usa o
          mesmo componente da agenda pública.
        </p>
        <AgendaEventPreviewFrame>
          <PresentationEventCard
            event={preview}
            detailsHref={previewDetailsHref}
          />
        </AgendaEventPreviewFrame>
        {item.status === "published" ? (
          <div className="flex flex-wrap gap-3">
            <Link
              href={agendaEventDetailPath(itemId)}
              className="text-sm font-semibold text-[var(--primary)] underline"
            >
              Abrir na agenda
            </Link>
            <Link
              href="/gestao/secretaria/agenda-interna"
              className="text-sm font-semibold text-[var(--primary)] underline"
            >
              Voltar à agenda interna
            </Link>
          </div>
        ) : (
          <p className="text-sm text-[var(--muted)]">
            Publique o item para exibir o evento na agenda do site.
          </p>
        )}
      </div>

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
            onClick={onBack}
          >
            Voltar
          </button>
          <button
            type="button"
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--border)] px-4 text-sm font-semibold"
            onClick={() => window.location.assign(listHref)}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="btn-primary min-h-11 px-5 text-sm font-semibold"
            disabled={
              item.status === "published" ||
              (!isPublic && item.participantCount < 1)
            }
            onClick={openPublish}
          >
            Publicar
          </button>
        </div>
      ) : null}
    </div>
  );
}