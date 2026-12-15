"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { MusicLoader } from "@/components/MusicLoader";
import { ConfirmationDialog } from "@/components/shared/ConfirmationDialog";
import { useAuth } from "@/contexts/AuthContext";
import { can } from "@/core/auth/permissions";
import {
  deleteDocumentTemplateFragment,
  listDocumentTemplateFragments,
} from "@/domains/documents/templateApi";
import { formatFooterLinePreview } from "@/domains/documents/templateVersionHelpers";
import type { DocumentTemplateFragment } from "@/domains/documents/types";
import { userFacingError } from "@/lib/userMessages";

export function DocumentFragmentsPanel() {
  const { roles, permissions } = useAuth();
  const canCreate = can(roles, "document_templates", "create", permissions);
  const canUpdate = can(roles, "document_templates", "update", permissions);
  const canDelete = can(roles, "document_templates", "delete", permissions);

  const [fragments, setFragments] = useState<DocumentTemplateFragment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<DocumentTemplateFragment | null>(null);
  const [deletePending, setDeletePending] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const rows = await listDocumentTemplateFragments();
      setFragments(rows);
    } catch (caught) {
      setError(
        userFacingError(
          caught,
          "Não foi possível carregar cabeçalhos e rodapés.",
        ),
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeletePending(true);
    try {
      await deleteDocumentTemplateFragment(deleting.id);
      setDeleting(null);
      await load();
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível excluir."));
    } finally {
      setDeletePending(false);
    }
  };

  if (loading) {
    return <MusicLoader label="Carregando cabeçalhos e rodapés…" />;
  }

  const headers = fragments.filter((item) => item.kind === "header");
  const footers = fragments.filter((item) => item.kind === "footer");

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-[var(--muted)]">
          Cadastre cabeçalhos (máx. 3 cm) e rodapés (1 linha) reutilizáveis para
          selecionar ao criar templates.
        </p>
        {canCreate ? (
          <div className="flex flex-wrap gap-2">
            <Link
              href="/gestao/secretaria/documentos/cabecalhos/novo"
              className="btn-primary inline-flex min-h-11 items-center justify-center px-4"
            >
              Novo cabeçalho
            </Link>
            <Link
              href="/gestao/secretaria/documentos/rodapes/novo"
              className="btn-outline-primary inline-flex min-h-11 items-center justify-center px-4"
            >
              Novo rodapé
            </Link>
          </div>
        ) : null}
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm"
        >
          {error}
        </p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-3">
          <h2 className="text-base font-semibold text-[var(--foreground)]">
            Cabeçalhos ({headers.length})
          </h2>
          <ul className="divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--card)]">
            {headers.length === 0 ? (
              <li className="p-5 text-sm text-[var(--muted)]">
                Nenhum cabeçalho cadastrado.
              </li>
            ) : (
              headers.map((header) => (
                <li
                  key={header.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-[var(--foreground)]">
                      {header.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--muted)]">
                      {header.active ? "Ativo" : "Inativo"} · altura máx. 3 cm
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {canUpdate ? (
                      <Link
                        href={`/gestao/secretaria/documentos/cabecalhos/${header.id}`}
                        className="inline-flex min-h-11 items-center rounded-full border border-[var(--border)] px-4 text-sm"
                      >
                        Editar
                      </Link>
                    ) : null}
                    {canDelete ? (
                      <button
                        type="button"
                        className="min-h-11 rounded-full border border-red-500/40 px-4 text-sm text-red-700 dark:text-red-300"
                        onClick={() => setDeleting(header)}
                      >
                        Excluir
                      </button>
                    ) : null}
                  </div>
                </li>
              ))
            )}
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-semibold text-[var(--foreground)]">
            Rodapés ({footers.length})
          </h2>
          <ul className="divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--card)]">
            {footers.length === 0 ? (
              <li className="p-5 text-sm text-[var(--muted)]">
                Nenhum rodapé cadastrado.
              </li>
            ) : (
              footers.map((footer) => (
                <li
                  key={footer.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-[var(--foreground)]">
                      {footer.title}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-[var(--muted)]">
                      {formatFooterLinePreview(footer.config) || "Linha vazia"}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {canUpdate ? (
                      <Link
                        href={`/gestao/secretaria/documentos/rodapes/${footer.id}`}
                        className="inline-flex min-h-11 items-center rounded-full border border-[var(--border)] px-4 text-sm"
                      >
                        Editar
                      </Link>
                    ) : null}
                    {canDelete ? (
                      <button
                        type="button"
                        className="min-h-11 rounded-full border border-red-500/40 px-4 text-sm text-red-700 dark:text-red-300"
                        onClick={() => setDeleting(footer)}
                      >
                        Excluir
                      </button>
                    ) : null}
                  </div>
                </li>
              ))
            )}
          </ul>
        </section>
      </div>

      <ConfirmationDialog
        open={deleting != null}
        title={
          deleting?.kind === "header" ? "Excluir cabeçalho" : "Excluir rodapé"
        }
        description={
          deleting
            ? `Remover "${deleting.title}"? Templates vinculados deixarão de usá-lo nas próximas gerações.`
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
