"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import { MusicLoader } from "@/components/MusicLoader";
import { ConfirmationDialog } from "@/components/shared/ConfirmationDialog";
import { IconSelect } from "@/components/shared/IconSelect";
import { useAuth } from "@/contexts/AuthContext";
import { adminOverridesCatalogStatus, can } from "@/core/auth/permissions";
import {
  deleteDocument,
  getDocument,
  listDocumentCategories,
  listDocuments,
} from "@/domains/documents/api";
import {
  DOCUMENT_MODAL_QUERY_PARAM,
  parseDocumentIdFromModalHost,
} from "@/domains/documents/documentShareUrl";
import type { DocumentListFilters } from "@/domains/documents/api";
import {
  DOCUMENT_STATUS_LABEL,
  DOCUMENT_STATUS_OPTIONS,
  type DocumentCategory,
  type DocumentRecord,
  type DocumentStatus,
} from "@/domains/documents/types";
import { documentFileTypeLabel } from "@/domains/documents/documentFileExtension";
import { listInternalAgendaItems } from "@/domains/internalAgenda/api";
import {
  agendaItemDisplayTitle,
  internalAgendaFilterSelectOptions,
  parseOptionalAgendaItemId,
} from "@/domains/internalAgenda/agendaLinkOptions";
import type { InternalAgendaItemSummary } from "@/domains/internalAgenda/types";
import { userFacingError } from "@/lib/userMessages";

import { DocumentAwarenessDeclineBadge } from "./DocumentAwarenessDeclineBadge";
import { DocumentRowActions } from "./DocumentRowActions";
import { DocumentPublishDialog } from "./DocumentPublishDialog";
import { DocumentViewerDialog } from "./DocumentViewerDialog";

function formatDate(value: string): string {
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(value));
  } catch {
    return value;
  }
}

function documentAgendaLabel(record: DocumentRecord): string {
  if (record.internalAgendaItemId == null) return "";
  const title = record.internalAgendaItemTitle?.trim();
  if (title) return title;
  return agendaItemDisplayTitle({
    id: record.internalAgendaItemId,
    title: "",
  });
}

export function DocumentsPanel() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const documentModalId = parseDocumentIdFromModalHost(
    searchParams.get(DOCUMENT_MODAL_QUERY_PARAM),
  );
  const { roles, permissions } = useAuth();
  const canCreate = can(roles, "documents", "create", permissions);
  const canUpdate = can(roles, "documents", "update", permissions);
  const canDelete = can(roles, "documents", "delete", permissions);
  const allowStatusOverride = adminOverridesCatalogStatus(roles);

  const [categories, setCategories] = useState<DocumentCategory[]>([]);
  const [agendaItems, setAgendaItems] = useState<InternalAgendaItemSummary[]>(
    [],
  );
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterCategoryId, setFilterCategoryId] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("");
  const [filterAgenda, setFilterAgenda] = useState("");
  const [filterFrom, setFilterFrom] = useState("");
  const [filterTo, setFilterTo] = useState("");
  const [deleting, setDeleting] = useState<DocumentRecord | null>(null);
  const [deletePending, setDeletePending] = useState(false);
  const [viewing, setViewing] = useState<DocumentRecord | null>(null);
  const [publishing, setPublishing] = useState<DocumentRecord | null>(null);
  const [notifying, setNotifying] = useState<DocumentRecord | null>(null);

  const categoryOptions = useMemo(
    () =>
      categories
        .filter((item) => item.active)
        .map((item) => ({
          value: String(item.id),
          label: item.name,
          icon: "folder",
        })),
    [categories],
  );

  const agendaFilterOptions = useMemo(
    () => internalAgendaFilterSelectOptions(agendaItems),
    [agendaItems],
  );

  const filters = useMemo((): DocumentListFilters => {
    const agendaItemId = parseOptionalAgendaItemId(filterAgenda);
    return {
      categoryId: filterCategoryId ? Number(filterCategoryId) : null,
      status: (filterStatus as DocumentStatus) || null,
      from: filterFrom || undefined,
      to: filterTo || undefined,
      internalAgendaItemId: agendaItemId,
    };
  }, [filterCategoryId, filterStatus, filterFrom, filterTo, filterAgenda]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [cats, agenda, docs] = await Promise.all([
        listDocumentCategories(),
        listInternalAgendaItems(),
        listDocuments(filters),
      ]);
      setCategories(cats);
      setAgendaItems(agenda);
      if (filterAgenda === "none") {
        setDocuments(docs.filter((row) => row.internalAgendaItemId == null));
      } else {
        setDocuments(docs);
      }
    } catch (caught) {
      setError(
        userFacingError(caught, "Não foi possível carregar os documentos."),
      );
    } finally {
      setLoading(false);
    }
  }, [filters, filterAgenda]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    if (documentModalId == null) {
      return;
    }
    let active = true;
    void getDocument(documentModalId)
      .then((record) => {
        if (active) setViewing(record);
      })
      .catch((caught) => {
        if (!active) return;
        setError(userFacingError(caught, "Não foi possível abrir o documento."));
      });
    return () => {
      active = false;
    };
  }, [documentModalId]);

  const closeViewer = useCallback(() => {
    setViewing(null);
    if (documentModalId == null) {
      return;
    }
    const params = new URLSearchParams(searchParams.toString());
    params.delete(DOCUMENT_MODAL_QUERY_PARAM);
    if (!params.get("aba")) {
      params.set("aba", "documentos");
    }
    const query = params.toString();
    router.replace(
      query
        ? `/gestao/secretaria/documentos?${query}`
        : "/gestao/secretaria/documentos?aba=documentos",
    );
  }, [documentModalId, router, searchParams]);

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeletePending(true);
    try {
      await deleteDocument(deleting.id);
      setDeleting(null);
      await loadData();
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível excluir o documento."));
    } finally {
      setDeletePending(false);
    }
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
        <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          <div className="flex min-w-0 flex-col gap-1 text-sm">
            <label
              htmlFor="documents-filter-category"
              className="font-medium text-[var(--foreground)]"
            >
              Categoria
            </label>
            <IconSelect
              id="documents-filter-category"
              label="Categoria"
              value={filterCategoryId}
              onChange={setFilterCategoryId}
              options={[
                { value: "", label: "Todas", icon: "filter_list" },
                ...categoryOptions,
              ]}
              triggerClassName="rounded-lg"
            />
          </div>
          <div className="flex min-w-0 flex-col gap-1 text-sm">
            <label
              htmlFor="documents-filter-agenda"
              className="font-medium text-[var(--foreground)]"
            >
              Evento da agenda
            </label>
            <IconSelect
              id="documents-filter-agenda"
              label="Evento da agenda"
              value={filterAgenda}
              onChange={setFilterAgenda}
              options={agendaFilterOptions}
              expandMenuToContent
              wrapOptionLabels
              triggerClassName="rounded-lg"
            />
          </div>
          <div className="flex min-w-0 flex-col gap-1 text-sm">
            <label
              htmlFor="documents-filter-status"
              className="font-medium text-[var(--foreground)]"
            >
              Status
            </label>
            <IconSelect
              id="documents-filter-status"
              label="Status"
              value={filterStatus}
              onChange={setFilterStatus}
              options={[
                { value: "", label: "Todos", icon: "filter_list" },
                ...DOCUMENT_STATUS_OPTIONS,
              ]}
              triggerClassName="rounded-lg"
            />
          </div>
          <label className="flex min-w-0 flex-col gap-1 text-sm">
            <span className="font-medium text-[var(--foreground)]">De</span>
            <input
              type="date"
              value={filterFrom}
              onChange={(event) => setFilterFrom(event.target.value)}
              className="min-h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 text-sm text-[var(--foreground)]"
            />
          </label>
          <label className="flex min-w-0 flex-col gap-1 text-sm">
            <span className="font-medium text-[var(--foreground)]">Até</span>
            <input
              type="date"
              value={filterTo}
              onChange={(event) => setFilterTo(event.target.value)}
              className="min-h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 text-sm text-[var(--foreground)]"
            />
          </label>
        </div>
        {canCreate ? (
          <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:justify-end">
            <Link
              href="/gestao/secretaria/documentos/novo"
              className="btn-primary inline-flex min-h-11 flex-1 items-center justify-center px-4 sm:flex-none"
            >
              Novo documento
            </Link>
            <Link
              href="/gestao/secretaria/documentos/novo?modo=lote"
              className="btn-outline-primary inline-flex min-h-11 flex-1 items-center justify-center px-4 sm:flex-none"
            >
              Envio em lote
            </Link>
            <Link
              href="/gestao/secretaria/documentos/gerar"
              className="btn-outline-primary inline-flex min-h-11 flex-1 items-center justify-center px-4 sm:flex-none"
            >
              A partir de template
            </Link>
          </div>
        ) : null}
      </div>

      {error ? (
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--destructive)]/40 bg-[var(--destructive)]/5 p-4 text-sm text-[var(--destructive)]"
          role="alert"
        >
          <span>{error}</span>
          <button
            type="button"
            className="min-h-11 rounded-lg px-3 font-semibold underline underline-offset-2"
            onClick={() => void loadData()}
          >
            Tentar novamente
          </button>
        </div>
      ) : null}

      {loading ? <MusicLoader label="Carregando documentos…" /> : null}

      {!loading && !error && documents.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)] p-8 text-[var(--muted)]">
          Nenhum documento encontrado com os filtros atuais.
        </p>
      ) : null}

      {!loading && documents.length > 0 ? (
        <>
          <div className="hidden overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--card)] md:block">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-[var(--border)] text-xs uppercase tracking-wide text-[var(--muted)]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Título</th>
                  <th className="px-4 py-3 font-semibold">Categoria</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Arquivo</th>
                  <th className="px-4 py-3 font-semibold">Tipo</th>
                  <th className="px-4 py-3 font-semibold">Agenda interna</th>
                  <th className="px-4 py-3 font-semibold">Atualizado</th>
                  <th className="px-4 py-3 text-center font-semibold">Ações</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((record) => (
                  <tr
                    key={record.id}
                    className="border-b border-[var(--border)] last:border-0"
                  >
                    <td className="px-4 py-3 font-medium">
                      <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="min-w-0 break-words">{record.title}</span>
                        <DocumentAwarenessDeclineBadge record={record} />
                      </span>
                    </td>
                    <td className="px-4 py-3">{record.categoryName ?? "—"}</td>
                    <td className="px-4 py-3">
                      {DOCUMENT_STATUS_LABEL[record.status]}
                    </td>
                    <td className="max-w-[12rem] truncate px-4 py-3 text-[var(--muted)]">
                      {record.originalFilename ?? "—"}
                    </td>
                    <td className="px-4 py-3 font-medium uppercase tracking-wide text-[var(--muted)]">
                      {documentFileTypeLabel(record)}
                    </td>
                    <td className="px-4 py-3">
                      {record.internalAgendaItemId ? (
                        <Link
                          href={`/gestao/secretaria/agenda-interna/${record.internalAgendaItemId}`}
                          className="text-[var(--primary)] underline-offset-2 hover:underline"
                        >
                          {documentAgendaLabel(record)}
                        </Link>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {formatDate(record.updatedAt)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-center">
                        <DocumentRowActions
                          record={record}
                          canUpdate={canUpdate}
                          canDelete={canDelete}
                          allowStatusOverride={allowStatusOverride}
                          onView={setViewing}
                          onEdit={(item) =>
                      router.push(
                        `/gestao/secretaria/documentos/${item.id}/editar`,
                      )
                    }
                          onDelete={setDeleting}
                          onPublish={setPublishing}
                          onNotify={setNotifying}
                          onError={setError}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="grid gap-3 md:hidden">
            {documents.map((record) => (
              <li
                key={record.id}
                className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4"
              >
                <h3 className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 font-semibold">
                  <span className="min-w-0 break-words">{record.title}</span>
                  <DocumentAwarenessDeclineBadge record={record} />
                </h3>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  {record.categoryName ?? "Sem categoria"} ·{" "}
                  {DOCUMENT_STATUS_LABEL[record.status]}
                  {record.hasFile ? (
                    <> · {documentFileTypeLabel(record)}</>
                  ) : null}
                </p>
                {record.internalAgendaItemId ? (
                  <p className="mt-1 text-sm">
                    <Link
                      href={`/gestao/secretaria/agenda-interna/${record.internalAgendaItemId}`}
                      className="text-[var(--primary)] underline-offset-2 hover:underline"
                    >
                      Agenda: {documentAgendaLabel(record)}
                    </Link>
                  </p>
                ) : null}
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Atualizado {formatDate(record.updatedAt)}
                </p>
                <div className="mt-3 flex justify-end">
                  <DocumentRowActions
                    record={record}
                    canUpdate={canUpdate}
                    canDelete={canDelete}
                    allowStatusOverride={allowStatusOverride}
                    onView={setViewing}
                    onEdit={(item) =>
                      router.push(
                        `/gestao/secretaria/documentos/${item.id}/editar`,
                      )
                    }
                    onDelete={setDeleting}
                    onPublish={setPublishing}
                    onNotify={setNotifying}
                    onError={setError}
                  />
                </div>
              </li>
            ))}
          </ul>
        </>
      ) : null}

      <DocumentViewerDialog
        record={viewing}
        onClose={closeViewer}
        onRecordChange={(next) => {
          setViewing(next);
          setDocuments((current) =>
            current.map((item) => (item.id === next.id ? next : item)),
          );
        }}
      />

      <DocumentPublishDialog
        record={publishing}
        onClose={() => setPublishing(null)}
        onPublished={loadData}
      />

      <DocumentPublishDialog
        mode="notify"
        record={notifying}
        onClose={() => setNotifying(null)}
        onPublished={loadData}
      />

      <ConfirmationDialog
        open={Boolean(deleting)}
        title="Excluir documento"
        description={
          deleting
            ? `Deseja excluir “${deleting.title}”? Só rascunhos podem ser removidos.`
            : ""
        }
        confirmLabel="Excluir"
        danger
        busy={deletePending}
        onConfirm={() => void confirmDelete()}
        onClose={() => setDeleting(null)}
      />
    </section>
  );
}