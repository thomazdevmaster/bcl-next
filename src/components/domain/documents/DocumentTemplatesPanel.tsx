"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

import { MusicLoader } from "@/components/MusicLoader";
import { ConfirmationDialog } from "@/components/shared/ConfirmationDialog";
import { useAuth } from "@/contexts/AuthContext";
import { can } from "@/core/auth/permissions";
import { listDocumentCategories } from "@/domains/documents/api";
import {
  deleteDocumentTemplate,
  listDocumentTemplates,
  publishDocumentTemplateVersion,
} from "@/domains/documents/templateApi";
import type { DocumentCategory, DocumentTemplate } from "@/domains/documents/types";
import { userFacingError } from "@/lib/userMessages";

export function DocumentTemplatesPanel() {
  const { roles, permissions } = useAuth();
  const canCreate = can(roles, "document_templates", "create", permissions);
  const canUpdate = can(roles, "document_templates", "update", permissions);
  const canDelete = can(roles, "document_templates", "delete", permissions);
  const canPublish = can(roles, "document_templates", "publish", permissions);

  const [categories, setCategories] = useState<DocumentCategory[]>([]);
  const [templates, setTemplates] = useState<DocumentTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<DocumentTemplate | null>(null);
  const [deletePending, setDeletePending] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const categoryName = useMemo(() => {
    const map = new Map(categories.map((item) => [item.id, item.name]));
    return (id: number) => map.get(id) ?? "—";
  }, [categories]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [categoryRows, templateRows] = await Promise.all([
        listDocumentCategories(),
        listDocumentTemplates(),
      ]);
      setCategories(categoryRows);
      setTemplates(templateRows);
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível carregar os templates."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handlePublish = async (template: DocumentTemplate) => {
    if (!template.currentVersionId) return;
    setActionError(null);
    try {
      await publishDocumentTemplateVersion(template.id, template.currentVersionId);
      await load();
    } catch (caught) {
      setActionError(userFacingError(caught, "Não foi possível publicar a versão."));
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeletePending(true);
    try {
      await deleteDocumentTemplate(deleting.id);
      setDeleting(null);
      await load();
    } catch (caught) {
      setActionError(userFacingError(caught, "Não foi possível excluir o template."));
    } finally {
      setDeletePending(false);
    }
  };

  if (loading) {
    return <MusicLoader label="Carregando templates…" />;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-[var(--muted)]">
          Modele memorandos e termos com versões, variáveis e formulário opcional.
        </p>
        {canCreate ? (
          <Link
            href="/gestao/secretaria/documentos/templates/novo"
            className="btn-primary inline-flex min-h-11 items-center justify-center px-4"
          >
            Novo template
          </Link>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm">
          {error}
        </p>
      ) : null}
      {actionError ? (
        <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm">
          {actionError}
        </p>
      ) : null}

      <ul className="divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--card)]">
        {templates.length === 0 ? (
          <li className="p-6 text-sm text-[var(--muted)]">Nenhum template cadastrado.</li>
        ) : (
          templates.map((template) => {
            const draftPendingPublish =
              template.currentVersionId != null &&
              template.latestPublishedVersionId !== template.currentVersionId;
            return (
              <li
                key={template.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="font-medium">{template.name}</p>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    {categoryName(template.categoryId)}
                    {template.code ? ` · ${template.code}` : ""}
                    {template.latestPublishedVersionCode
                      ? ` · publicada ${template.latestPublishedVersionCode}`
                      : ""}
                  </p>
                  {draftPendingPublish ? (
                    <p className="mt-1 text-xs text-amber-800 dark:text-amber-200">
                      Há versão em rascunho aguardando publicação.
                    </p>
                  ) : null}
                </div>
                <div className="flex flex-wrap gap-2">
                  {canUpdate ? (
                    <Link
                      href={`/gestao/secretaria/documentos/templates/${template.id}`}
                      className="inline-flex min-h-11 items-center rounded-full border border-[var(--border)] px-4 text-sm"
                    >
                      Editar
                    </Link>
                  ) : null}
                  {canPublish && draftPendingPublish ? (
                    <button
                      type="button"
                      className="min-h-11 rounded-full bg-[var(--color-brand)] px-4 text-sm font-medium text-[var(--color-ink)]"
                      onClick={() => void handlePublish(template)}
                    >
                      Publicar versão
                    </button>
                  ) : null}
                  {canDelete ? (
                    <button
                      type="button"
                      className="min-h-11 rounded-full border border-red-500/40 px-4 text-sm text-red-700 dark:text-red-300"
                      onClick={() => setDeleting(template)}
                    >
                      Excluir
                    </button>
                  ) : null}
                </div>
              </li>
            );
          })
        )}
      </ul>

      <ConfirmationDialog
        open={deleting != null}
        title="Excluir template"
        description={
          deleting
            ? `Remover "${deleting.name}"? Documentos já gerados não são apagados.`
            : ""
        }
        confirmLabel="Excluir"
        danger
        busy={deletePending}
        onConfirm={() => void confirmDelete()}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
