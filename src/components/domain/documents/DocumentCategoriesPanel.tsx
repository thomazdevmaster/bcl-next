"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";

import { FormStageBlock } from "@/components/forms/FormStageBlock";
import { FormStageField } from "@/components/forms/FormStageField";
import { FormView } from "@/components/forms/core/FormView";
import { MusicLoader } from "@/components/MusicLoader";
import { ConfirmationDialog } from "@/components/shared/ConfirmationDialog";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import { useAuth } from "@/contexts/AuthContext";
import { can } from "@/core/auth/permissions";
import {
  deleteDocumentCategory,
  listDocumentCategories,
  saveDocumentCategory,
} from "@/domains/documents/api";
import {
  type DocumentCategoryFormValues,
  documentCategorySchema,
} from "@/domains/documents/schemas/category.schema";
import type { DocumentCategory } from "@/domains/documents/types";
import { userFacingError } from "@/lib/userMessages";

const emptyCategory: DocumentCategoryFormValues = {
  name: "",
  description: "",
  active: true,
};

export function DocumentCategoriesPanel() {
  const { roles, permissions } = useAuth();
  const canManage = can(roles, "documents", "update", permissions);
  const [categories, setCategories] = useState<DocumentCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<DocumentCategory | null>(null);
  const [deleting, setDeleting] = useState<DocumentCategory | null>(null);
  const [deletePending, setDeletePending] = useState(false);

  const form = useForm<DocumentCategoryFormValues>({
    resolver: zodResolver(documentCategorySchema),
    defaultValues: emptyCategory,
    mode: "onTouched",
  });

  const sorted = useMemo(
    () =>
      [...categories].sort((left, right) =>
        left.name.localeCompare(right.name, "pt-BR"),
      ),
    [categories],
  );

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setCategories(await listDocumentCategories());
    } catch (caught) {
      setError(
        userFacingError(caught, "Não foi possível carregar as categorias."),
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  const openCreate = () => {
    setEditing(null);
    form.reset(emptyCategory);
    setSaveError(null);
    setFormOpen(true);
  };

  const openEdit = (category: DocumentCategory) => {
    setEditing(category);
    form.reset({
      name: category.name,
      description: category.description ?? "",
      active: category.active,
    });
    setSaveError(null);
    setFormOpen(true);
  };

  const closeDialog = () => {
    if (saving) return;
    setSaveError(null);
    setFormOpen(false);
    setEditing(null);
    form.reset(emptyCategory);
  };

  const saveCategory = async (values: DocumentCategoryFormValues) => {
    setSaving(true);
    setSaveError(null);
    try {
      const saved = await saveDocumentCategory(values, editing);
      setCategories((current) =>
        editing
          ? current.map((item) => (item.id === saved.id ? saved : item))
          : [...current, saved],
      );
      closeDialog();
    } catch (caught) {
      setSaveError(
        userFacingError(caught, "Não foi possível salvar a categoria."),
      );
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeletePending(true);
    try {
      await deleteDocumentCategory(deleting.id);
      setCategories((current) =>
        current.filter((item) => item.id !== deleting.id),
      );
      setDeleting(null);
    } catch (caught) {
      setError(
        userFacingError(caught, "Não foi possível excluir a categoria."),
      );
    } finally {
      setDeletePending(false);
    }
  };

  return (
    <section className="mx-auto w-full max-w-5xl space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Categorias de documento</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Memorandos, convocações, atas e demais tipos institucionais.
          </p>
        </div>
        {canManage && !formOpen ? (
          <button
            type="button"
            className="btn-primary min-h-11 px-4"
            onClick={openCreate}
          >
            Nova categoria
          </button>
        ) : null}
      </header>

      {error ? (
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--destructive)]/40 bg-[var(--destructive)]/5 p-4 text-sm text-[var(--destructive)]"
          role="alert"
        >
          <span>{error}</span>
          <button
            type="button"
            className="min-h-11 rounded-lg px-3 font-semibold underline underline-offset-2"
            onClick={() => void loadCategories()}
          >
            Tentar novamente
          </button>
        </div>
      ) : null}

      {loading ? <MusicLoader label="Carregando categorias…" /> : null}

      {!loading && !error && sorted.length === 0 && !formOpen ? (
        <p className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)] p-8 text-[var(--muted)]">
          Nenhuma categoria cadastrada.
        </p>
      ) : null}

      {sorted.length > 0 ? (
        <ul className="grid gap-3 sm:grid-cols-2">
          {sorted.map((category) => (
            <li
              key={String(category.id)}
              className="flex min-w-0 items-start justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4"
            >
              <div className="min-w-0">
                <h3 className="break-words font-semibold">{category.name}</h3>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  {category.active ? "Ativa" : "Inativa"}
                </p>
                {category.description?.trim() ? (
                  <p className="mt-2 line-clamp-3 text-sm text-[var(--foreground)]/80">
                    {category.description}
                  </p>
                ) : null}
              </div>
              {canManage ? (
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    className="btn-outline-primary min-h-11 px-3 text-sm"
                    onClick={() => openEdit(category)}
                    aria-label={`Editar ${category.name}`}
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    className="min-h-11 rounded-lg border border-[var(--destructive)]/40 px-3 text-sm font-semibold text-[var(--destructive)]"
                    onClick={() => setDeleting(category)}
                    aria-label={`Excluir ${category.name}`}
                  >
                    Excluir
                  </button>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}

      {formOpen ? (
        <FormProvider {...form}>
          <FormView
            eyebrow="Documentos"
            title={editing ? "Editar categoria" : "Nova categoria"}
            description="Nome e estado da categoria de documento."
            onSubmit={form.handleSubmit(saveCategory)}
            noValidate
            className="!p-4 sm:!p-6"
            formClassName="space-y-4"
          >
            {saveError ? (
              <p
                className="rounded-xl bg-[var(--destructive)]/10 p-3 text-sm text-[var(--destructive)]"
                role="alert"
              >
                {saveError}
              </p>
            ) : null}
            <FormStageBlock title="Dados" surface="plain">
              <FormStageField<DocumentCategoryFormValues>
                name="name"
                label="Nome"
                type="text"
                required
                maxLength={80}
              />
              <FormStageField<DocumentCategoryFormValues>
                name="description"
                label="Descrição"
                type="textarea"
                optionalMessage="Opcional. Texto de apoio sobre o uso desta categoria."
              />
              <IconCheckbox
                name="active"
                label="Categoria ativa"
                icon="check_circle"
                checked={form.watch("active")}
                onChange={(value) =>
                  form.setValue("active", value, { shouldTouch: true })
                }
              />
            </FormStageBlock>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                className="btn-outline-primary min-h-12 px-4"
                disabled={saving}
                onClick={closeDialog}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="btn-primary min-h-12 px-4"
                disabled={saving}
              >
                {saving ? "Salvando…" : "Salvar categoria"}
              </button>
            </div>
          </FormView>
        </FormProvider>
      ) : null}

      <ConfirmationDialog
        open={Boolean(deleting)}
        title="Excluir categoria"
        description={
          deleting
            ? `Deseja excluir “${deleting.name}”? Documentos vinculados impedem a exclusão.`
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