"use client";

import { createColumnHelper } from "@tanstack/react-table";
import { useCallback, useEffect, useMemo, useState } from "react";

import { CommunityStoryStatusBadge } from "@/components/communityStories/CommunityStoryStatusBadge";
import { ConfirmationDialog } from "@/components/shared/ConfirmationDialog";
import { TableRowActions } from "@/components/tables/core/TableRowActions";
import { createCrudTableRowActions } from "@/components/tables/core/table-actions";
import { TableView } from "@/components/tables/core/TableView";
import { tableFeatures } from "@/components/tables/core/table-features";
import type { TableColumnDef } from "@/components/tables/core/table-features";
import { useAuth } from "@/contexts/AuthContext";
import { can } from "@/core/auth/permissions";
import { hasRole } from "@/core/auth/roles";
import {
  deleteCurationCommunityStory,
  listCurationCommunityStories,
} from "@/domains/communityStories/api";
import {
  canAnalyzeCommunityStory,
  canDeleteCommunityStory,
  canViewCommunityStoryInGestao,
} from "@/domains/communityStories/gestaoActions";
import {
  COMMUNITY_STORY_STATUSES,
  type CommunityStory,
} from "@/domains/communityStories/types";
import { gestaoCommunityStoryStatusLabel } from "@/domains/communityStories/statusLabels";
import { failureMessage } from "@/lib/userMessages";

const columnHelper = createColumnHelper<typeof tableFeatures, CommunityStory>();

function formatSubmittedAt(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}

export function CommunityStoriesCurationCatalogTable() {
  const { roles, permissions } = useAuth();
  const isAdmin = hasRole(roles, "admin");
  const canApprove = can(roles, "community_stories", "approve", permissions);
  const [items, setItems] = useState<CommunityStory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CommunityStory | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await listCurationCommunityStories("catalog"));
    } catch (caught: unknown) {
      setError(failureMessage(caught, "Não foi possível carregar os relatos."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchItems();
  }, [fetchItems]);

  const columns = useMemo<TableColumnDef<CommunityStory>[]>(
    () => [
      columnHelper.accessor((row): unknown => row.title, {
        id: "title",
        header: "Título",
        cell: ({ row }) => (
          <span className="font-medium">{row.original.title}</span>
        ),
      }),
      columnHelper.accessor((row): unknown => row.authorName ?? row.authorUserId, {
        id: "author",
        header: "Autor",
        cell: ({ row }) =>
          row.original.authorName ?? `Autor #${row.original.authorUserId}`,
      }),
      columnHelper.accessor((row): unknown => row.submittedAt ?? "", {
        id: "submittedAt",
        header: "Envio",
        cell: ({ row }) => formatSubmittedAt(row.original.submittedAt),
      }),
      columnHelper.accessor((row): unknown => row.status, {
        id: "status",
        header: "Status",
        enableColumnFilter: true,
        filterFn: "includesAnyString",
        meta: {
          filterVariant: "select",
          filterInPanelDefault: true,
          filterSelectOptions: COMMUNITY_STORY_STATUSES,
          filterSelectOptionLabel: (value) =>
            gestaoCommunityStoryStatusLabel(value),
        },
        cell: ({ row }) => (
          <CommunityStoryStatusBadge status={row.original.status} />
        ),
      }),
      columnHelper.accessor((row): unknown => row.curatorName ?? "", {
        id: "curator",
        header: "Responsável",
        cell: ({ row }) => row.original.curatorName ?? "—",
      }),
    ],
    [],
  );

  const getRowActions = useCallback(
    (story: CommunityStory) =>
      createCrudTableRowActions({
        edit: canAnalyzeCommunityStory(story.status)
          ? {
              label: "Analisar",
              href: `/gestao/communityStories/${story.id}`,
              onSelect: () =>
                window.location.assign(`/gestao/communityStories/${story.id}`),
            }
          : undefined,
        view: canViewCommunityStoryInGestao(story.status)
          ? story.status === "published" && story.slug
            ? {
                label: "Ver",
                href: `/communityStories/${story.slug}`,
                onSelect: () =>
                  window.open(
                    `/communityStories/${story.slug}`,
                    "_blank",
                    "noopener",
                  ),
              }
            : {
                label: "Ver",
                href: `/gestao/communityStories/${story.id}/ver`,
                onSelect: () =>
                  window.location.assign(
                    `/gestao/communityStories/${story.id}/ver`,
                  ),
              }
          : undefined,
        remove:
          canDeleteCommunityStory(story.status, isAdmin) &&
          (isAdmin || canApprove)
            ? {
                label: "Excluir",
                onSelect: () => setDeleteTarget(story),
              }
            : undefined,
      }),
    [canApprove, isAdmin],
  );

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setError(null);
    try {
      await deleteCurationCommunityStory(deleteTarget.id);
      setItems((current) => current.filter((row) => row.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (caught: unknown) {
      setError(failureMessage(caught, "Não foi possível excluir o relato."));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <TableView
        tableId="community-stories-catalog"
        data={items}
        columns={columns}
        getRowId={(row) => String(row.id)}
        loading={loading}
        error={error}
        onRefresh={() => void fetchItems()}
        globalFilterLabel="Buscar por título, autor, status ou responsável"
        emptyMessage="Nenhum relato cadastrado."
        noResultsMessage="Nenhum relato corresponde à busca ou aos filtros."
        getRowLabel={(row) => row.title}
        getMobilePrimaryLabel={(row) =>
          gestaoCommunityStoryStatusLabel(row.status)
        }
        getMobilePrimary={(row) => row.title}
        renderRowActions={(row) => <TableRowActions actions={getRowActions(row)} />}
        renderMobileRowActions={getRowActions}
        toolbarLabels={{ section: "Todos os relatos" }}
      />
      <ConfirmationDialog
        open={deleteTarget != null}
        title="Excluir relato"
        description={
          deleteTarget
            ? `Excluir permanentemente «${deleteTarget.title}»? Esta ação não pode ser desfeita.`
            : ""
        }
        confirmLabel={deleting ? "Excluindo…" : "Excluir"}
        danger
        busy={deleting}
        closeOnBackdropClick={!deleting}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        onConfirm={() => void confirmDelete()}
      />
    </>
  );
}