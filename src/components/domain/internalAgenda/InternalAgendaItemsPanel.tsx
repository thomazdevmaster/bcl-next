"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import { ConfirmationDialog } from "@/components/shared/ConfirmationDialog";
import { TableView } from "@/components/tables/core/TableView";
import { useAuth } from "@/contexts/AuthContext";
import { can } from "@/core/auth/permissions";
import {
  cancelInternalAgendaItem,
  deleteInternalAgendaItem,
  createInternalAgendaItem,
  getInternalAgendaItem,
  listInternalAgendaItems,
} from "@/domains/internalAgenda/api";
import { internalAgendaItemDisplayTitle } from "@/domains/internalAgenda/itemListLabels";
import { resolveParticipantsAudienceDefaults } from "@/domains/internalAgenda/participantsAudienceDefaults";
import { publicationSettingsFromDraft } from "@/domains/internalAgenda/schemas/publicationSettings.schema";
import type { InternalAgendaItemDetail } from "@/domains/internalAgenda/types";
import type { InternalAgendaItemSummary } from "@/domains/internalAgenda/types";
import { pollEventAudienceFromSnapshot } from "@/domains/polls/schemas/pollEventAudience.schema";
import { userFacingError } from "@/lib/userMessages";

import { createInternalAgendaItemsTableColumns } from "./internalAgendaItemsTableColumns";
import { InternalAgendaInviteDialog } from "./InternalAgendaInviteDialog";
import { InternalAgendaItemRowActions } from "./InternalAgendaItemRowActions";
import { InternalAgendaPublishDialog } from "./InternalAgendaPublishDialog";

function itemPath(id: number, secao?: string): string {
  const base = `/gestao/secretaria/agenda-interna/${id}`;
  return secao ? `${base}?secao=${secao}` : base;
}

export function InternalAgendaItemsPanel() {
  const router = useRouter();
  const { roles, permissions } = useAuth();
  const canCreate = can(roles, "internal_agenda", "create", permissions);
  const canUpdate = can(roles, "internal_agenda", "update", permissions);
  const canDelete = can(roles, "internal_agenda", "delete", permissions);

  const columns = useMemo(() => createInternalAgendaItemsTableColumns(), []);

  const [items, setItems] = useState<InternalAgendaItemSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const [deleteTarget, setDeleteTarget] =
    useState<InternalAgendaItemSummary | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const [cancelTarget, setCancelTarget] =
    useState<InternalAgendaItemSummary | null>(null);
  const [cancelBusy, setCancelBusy] = useState(false);

  const [publishSummary, setPublishSummary] =
    useState<InternalAgendaItemSummary | null>(null);
  const [publishDetail, setPublishDetail] =
    useState<InternalAgendaItemDetail | null>(null);
  const [publishAudience, setPublishAudience] = useState<
    ReturnType<typeof pollEventAudienceFromSnapshot> | undefined
  >();

  const [inviteSummary, setInviteSummary] =
    useState<InternalAgendaItemSummary | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await listInternalAgendaItems());
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível carregar os itens."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openPublish = async (row: InternalAgendaItemSummary) => {
    setError(null);
    try {
      const detail = await getInternalAgendaItem(row.id);
      const audience = await resolveParticipantsAudienceDefaults(detail);
      setPublishAudience(audience);
      setPublishDetail(detail);
      setPublishSummary(row);
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível abrir a publicação."));
    }
  };

  const handleCreate = async () => {
    if (!canCreate || creating) return;
    setCreating(true);
    setError(null);
    try {
      const created = await createInternalAgendaItem({});
      router.push(itemPath(created.id, "dados"));
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível criar o item."));
    } finally {
      setCreating(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget || !canDelete) return;
    setDeleteBusy(true);
    setError(null);
    try {
      await deleteInternalAgendaItem(deleteTarget.id);
      setItems((current) =>
        current.filter((row) => row.id !== deleteTarget.id),
      );
      setDeleteTarget(null);
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível remover o item."));
    } finally {
      setDeleteBusy(false);
    }
  };

  const confirmCancel = async () => {
    if (!cancelTarget || !canUpdate) return;
    setCancelBusy(true);
    setError(null);
    try {
      const updated = await cancelInternalAgendaItem(cancelTarget.id);
      setItems((current) =>
        current.map((row) =>
          row.id === updated.id
            ? { ...row, status: updated.status }
            : row,
        ),
      );
      setCancelTarget(null);
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível cancelar o evento."));
    } finally {
      setCancelBusy(false);
    }
  };

  const navigateView = (row: InternalAgendaItemSummary) => {
    const secao =
      row.status === "published" || row.status === "cancelled"
        ? "publicacao"
        : "dados";
    router.push(itemPath(row.id, secao));
  };

  const navigateEdit = (row: InternalAgendaItemSummary) => {
    const secao = row.status === "draft" ? "dados" : "documentos";
    router.push(itemPath(row.id, secao));
  };

  const renderRowActions = (row: InternalAgendaItemSummary) => (
    <InternalAgendaItemRowActions
      record={row}
      canUpdate={canUpdate}
      canDelete={canDelete}
      onView={navigateView}
      onEdit={navigateEdit}
      onDelete={setDeleteTarget}
      onCancel={setCancelTarget}
      onPublish={(target) => void openPublish(target)}
      onInvite={setInviteSummary}
    />
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[var(--muted)]">
          {items.length === 1 ? "1 item" : `${items.length} itens`}
        </p>
        {canCreate ? (
          <button
            type="button"
            onClick={() => void handleCreate()}
            disabled={creating}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 text-sm font-medium text-[var(--primary-foreground)] min-[960px]:inline-flex"
          >
            <span className="material-symbols-outlined text-lg" aria-hidden>
              add
            </span>
            {creating ? "Criando…" : "Novo item"}
          </button>
        ) : null}
      </div>

      {error ? (
        <p className="text-sm text-[var(--danger)]" role="alert">
          {error}
        </p>
      ) : null}

      <TableView
        tableId="internal-agenda-items"
        data={items}
        columns={columns}
        getRowId={(row) => String(row.id)}
        loading={loading}
        error={error}
        onRefresh={() => void load()}
        globalFilterLabel="Buscar por título, categoria, data, visibilidade ou status"
        emptyMessage="Nenhum item cadastrado."
        noResultsMessage="Nenhum item corresponde à busca ou aos filtros."
        getRowLabel={(row) => internalAgendaItemDisplayTitle(row.title)}
        getMobilePrimary={(row) =>
          internalAgendaItemDisplayTitle(row.title)
        }
        getMobilePrimaryLabel={(row) =>
          row.categoryName?.trim() || "Sem categoria"
        }
        mobilePrimaryAction={
          canCreate ? (
            <button
              type="button"
              className="btn-primary inline-flex min-h-11 w-full items-center justify-center px-4"
              disabled={creating}
              onClick={() => void handleCreate()}
            >
              {creating ? "Criando…" : "Novo item"}
            </button>
          ) : undefined
        }
        renderRowActions={renderRowActions}
        renderMobileRowActions={(row) => {
          const draft = row.status === "draft";
          return [
            {
              label: "Visualizar",
              icon: "visibility",
              onSelect: () => navigateView(row),
            },
            ...(canUpdate && draft
              ? [
                  {
                    label: "Editar",
                    icon: "edit",
                    onSelect: () => navigateEdit(row),
                  },
                  {
                    label: "Publicar",
                    icon: "publish",
                    onSelect: () => void openPublish(row),
                  },
                ]
              : []),
            ...(canUpdate && row.status === "published"
              ? [
                  {
                    label: "Editar",
                    icon: "edit",
                    onSelect: () => navigateEdit(row),
                  },
                  {
                    label: "Enviar convite",
                    icon: "mail",
                    onSelect: () => setInviteSummary(row),
                  },
                  {
                    label: "Cancelar",
                    icon: "event_busy",
                    onSelect: () => setCancelTarget(row),
                    danger: true,
                  },
                ]
              : []),
            ...(canDelete && draft
              ? [
                  {
                    label: "Remover",
                    icon: "delete",
                    onSelect: () => setDeleteTarget(row),
                    danger: true,
                  },
                ]
              : []),
          ];
        }}
        mobileSelectionEnabled={canDelete}
        onDeleteSelected={(targets, clearSelection) => {
          const drafts = targets.filter((row) => row.status === "draft");
          if (drafts.length === 0) return;
          clearSelection();
          if (drafts.length === 1) {
            setDeleteTarget(drafts[0]);
            return;
          }
          setError(
            "Selecione um rascunho por vez para remover pela listagem.",
          );
        }}
      />

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        title="Remover item?"
        description={
          deleteTarget
            ? `O rascunho “${internalAgendaItemDisplayTitle(deleteTarget.title)}” será excluído permanentemente.`
            : "O rascunho selecionado será excluído permanentemente."
        }
        confirmLabel={deleteBusy ? "Removendo…" : "Remover"}
        busy={deleteBusy}
        danger
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />

      <ConfirmationDialog
        open={Boolean(cancelTarget)}
        title="Cancelar evento?"
        description={
          cancelTarget
            ? `O evento “${internalAgendaItemDisplayTitle(cancelTarget.title)}” ficará marcado como cancelado na agenda.`
            : "O evento selecionado ficará marcado como cancelado na agenda."
        }
        confirmLabel={cancelBusy ? "Cancelando…" : "Cancelar evento"}
        busy={cancelBusy}
        danger
        onClose={() => setCancelTarget(null)}
        onConfirm={() => void confirmCancel()}
      />

      {publishSummary && publishDetail ? (
        <InternalAgendaPublishDialog
          open
          itemId={publishSummary.id}
          itemTitle={publishSummary.title}
          itemDescription={publishDetail.description}
          itemVisibility={publishDetail.visibility}
          publicationSettings={publicationSettingsFromDraft(
            publishDetail.publicationDraft,
          )}
          defaultAudience={publishAudience}
          onClose={() => {
            setPublishSummary(null);
            setPublishDetail(null);
            setPublishAudience(undefined);
          }}
          onPublished={async () => {
            await load();
            setPublishSummary(null);
            setPublishDetail(null);
            setPublishAudience(undefined);
          }}
        />
      ) : null}

      {inviteSummary ? (
        <InternalAgendaInviteDialog
          open
          itemId={inviteSummary.id}
          defaultTitle={inviteSummary.title}
          defaultNotificationTitle={inviteSummary.title.trim()}
          onClose={() => setInviteSummary(null)}
          onSent={() => void load()}
        />
      ) : null}
    </div>
  );
}