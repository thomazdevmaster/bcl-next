"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { DocumentFormDialog } from "@/components/domain/documents/DocumentFormDialog";
import { DocumentPublishDialog } from "@/components/domain/documents/DocumentPublishDialog";
import { DocumentRowActions } from "@/components/domain/documents/DocumentRowActions";
import { DocumentViewerDialog } from "@/components/domain/documents/DocumentViewerDialog";
import { MusicLoader } from "@/components/MusicLoader";
import { ConfirmationDialog } from "@/components/shared/ConfirmationDialog";
import { deleteDocument, listDocumentCategories, listDocuments } from "@/domains/documents/api";
import { updateInternalAgendaItem } from "@/domains/internalAgenda/api";
import type { InternalAgendaItemDetail } from "@/domains/internalAgenda/types";
import {
  DOCUMENT_STATUS_LABEL,
  type DocumentCategory,
  type DocumentRecord,
} from "@/domains/documents/types";
import {
  pollEventAudienceFromSnapshot,
  type PollEventAudienceFormValues,
} from "@/domains/polls/schemas/pollEventAudience.schema";
import { userFacingError } from "@/lib/userMessages";

import { InternalAgendaSkipStepCheckbox } from "./InternalAgendaSkipStepCheckbox";
import { InternalAgendaTabFooter } from "./InternalAgendaTabFooter";

function formatUpdatedAt(value: string): string {
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(value));
  } catch {
    return value;
  }
}

type Props = {
  itemId: number;
  item: InternalAgendaItemDetail;
  canUpdate: boolean;
  canDelete: boolean;
  allowStatusOverride?: boolean;
  onBack: () => void;
  onCancel: () => void;
  onSaveDraftClose: () => void;
  onAdvance: () => void;
  onDocumentsChange?: () => void | Promise<void>;
  onItemUpdated?: (item: InternalAgendaItemDetail) => void;
};

export function InternalAgendaDocumentsTab({
  itemId,
  item,
  canUpdate,
  canDelete,
  allowStatusOverride = false,
  onBack,
  onCancel,
  onSaveDraftClose,
  onAdvance,
  onDocumentsChange,
  onItemUpdated,
}: Props) {
  const [categories, setCategories] = useState<DocumentCategory[]>([]);
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<DocumentRecord | null>(null);
  const [viewing, setViewing] = useState<DocumentRecord | null>(null);
  const [publishing, setPublishing] = useState<DocumentRecord | null>(null);
  const [deleting, setDeleting] = useState<DocumentRecord | null>(null);
  const [deletePending, setDeletePending] = useState(false);
  const [skipBusy, setSkipBusy] = useState(false);

  const categoryOptions = useMemo(
    () =>
      categories
        .filter((row) => row.active)
        .map((row) => ({
          value: String(row.id),
          label: row.name,
          icon: "folder" as const,
        })),
    [categories],
  );

  const defaultPublishAudience = useMemo((): PollEventAudienceFormValues => {
    return pollEventAudienceFromSnapshot(
      item.participantAudience as Parameters<
        typeof pollEventAudienceFromSnapshot
      >[0],
    );
  }, [item.participantAudience]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [cats, docs] = await Promise.all([
        listDocumentCategories(),
        listDocuments({ internalAgendaItemId: itemId }),
      ]);
      setCategories(cats);
      setDocuments(docs);
    } catch (caught) {
      setError(
        userFacingError(caught, "Não foi possível carregar os documentos."),
      );
    } finally {
      setLoading(false);
    }
  }, [itemId]);

  useEffect(() => {
    void load();
  }, [load]);

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeletePending(true);
    setError(null);
    try {
      await deleteDocument(deleting.id);
      setDeleting(null);
      await load();
      await onDocumentsChange?.();
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível remover."));
    } finally {
      setDeletePending(false);
    }
  };

  const persistSkip = async (documentsSkipped: boolean) => {
    if (!canUpdate || !onItemUpdated) return;
    setSkipBusy(true);
    setError(null);
    try {
      const updated = await updateInternalAgendaItem(itemId, {
        documentsSkipped,
      });
      onItemUpdated(updated);
    } catch (caught) {
      setError(
        userFacingError(caught, "Não foi possível atualizar a opção de envio."),
      );
    } finally {
      setSkipBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      {canUpdate ? (
        <>
          <InternalAgendaSkipStepCheckbox
            checked={Boolean(item.documentsSkipped)}
            disabled={skipBusy}
            label="Não enviar documentos"
            onChange={(checked) => void persistSkip(checked)}
          />
          <button
            type="button"
            className="btn-primary min-h-11 px-4"
            disabled={skipBusy || Boolean(item.documentsSkipped)}
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            Anexar documento
          </button>
        </>
      ) : null}

      {error ? (
        <p className="text-sm text-[var(--danger)]" role="alert">
          {error}
        </p>
      ) : null}

      {loading ? (
        <MusicLoader label="Carregando documentos…" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-[var(--surface-muted)] text-xs uppercase tracking-wide text-[var(--muted)]">
              <tr>
                <th className="w-12 px-3 py-2" aria-hidden />
                <th className="px-3 py-2">Título</th>
                <th className="px-3 py-2">Categoria</th>
                <th className="px-3 py-2">Arquivo</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Atualizado</th>
                <th className="px-3 py-2 text-center">Ações</th>
              </tr>
            </thead>
            <tbody>
              {documents.map((record) => {
                const published = record.status !== "draft";
                return (
                  <tr
                    key={record.id}
                    className="border-t border-[var(--border)]"
                  >
                    <td className="px-3 py-2 align-top">
                      {published ? (
                        <span
                          className="material-icons text-lg text-emerald-600"
                          aria-label={`${record.title} publicado`}
                        >
                          check_circle
                        </span>
                      ) : (
                        <span
                          className="inline-block h-5 w-5"
                          aria-hidden
                        />
                      )}
                    </td>
                    <td className="px-3 py-2 align-top font-medium">
                      {record.title}
                    </td>
                    <td className="px-3 py-2 align-top">
                      {record.categoryName ?? "—"}
                    </td>
                    <td className="max-w-[14rem] truncate px-3 py-2 align-top text-[var(--muted)]">
                      {record.originalFilename ?? "—"}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 align-top">
                      {DOCUMENT_STATUS_LABEL[record.status] ?? record.status}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 align-top">
                      {formatUpdatedAt(record.updatedAt)}
                    </td>
                    <td className="px-3 py-2 align-top">
                      <div className="flex justify-center">
                        <DocumentRowActions
                          record={record}
                          canUpdate={canUpdate}
                          canDelete={canDelete}
                          allowStatusOverride={allowStatusOverride}
                          deleteLabel="Remover"
                          onView={setViewing}
                          onEdit={(row) => {
                            setEditing(row);
                            setFormOpen(true);
                          }}
                          onDelete={setDeleting}
                          onPublish={setPublishing}
                          onNotify={setPublishing}
                          onError={setError}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
              {documents.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-3 py-8 text-center text-[var(--muted)]"
                  >
                    Nenhum documento anexado. Marque a opção acima para avançar sem
                    anexar.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      )}

      <InternalAgendaTabFooter
        canUpdate={canUpdate}
        busy={loading || deletePending || skipBusy}
        onBack={onBack}
        onCancel={onCancel}
        onSaveDraftClose={onSaveDraftClose}
        onAdvance={onAdvance}
      />

      <DocumentFormDialog
        open={formOpen}
        mode={editing ? "edit" : "create-single"}
        editing={editing}
        categoryOptions={categoryOptions}
        attachFlow={editing ? undefined : "internalAgenda"}
        defaultPublishAudience={defaultPublishAudience}
        internalAgendaItemId={itemId}
        allowStatusOverride={allowStatusOverride}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSaved={async () => {
          await load();
          await onDocumentsChange?.();
        }}
      />

      {publishing ? (
        <DocumentPublishDialog
          mode="publish"
          record={publishing}
          defaultAudience={defaultPublishAudience}
          onClose={() => setPublishing(null)}
          onPublished={async () => {
            setPublishing(null);
            await load();
            await onDocumentsChange?.();
          }}
        />
      ) : null}

      {viewing ? (
        <DocumentViewerDialog
          record={viewing}
          onClose={() => setViewing(null)}
        />
      ) : null}

      <ConfirmationDialog
        open={Boolean(deleting)}
        title="Remover documento"
        description={
          deleting
            ? `Remover “${deleting.title}” da agenda interna? Esta ação não pode ser desfeita.`
            : ""
        }
        confirmLabel="Remover"
        danger
        busy={deletePending}
        onConfirm={() => void confirmDelete()}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}